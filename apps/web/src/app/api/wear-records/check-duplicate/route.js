import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// POST /api/wear-records/check-duplicate - 检测重复穿搭
export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "未授权" }, { status: 401 });
    }

    const body = await request.json();
    const { outfit_id, occasion_id, met_people } = body;

    if (!outfit_id) {
      return Response.json({
        has_duplicates: false,
        duplicate_records: [],
      });
    }

    // 查询相同搭配的所有记录（最近6个月）
    const query = `
      SELECT 
        wh.id,
        wh.worn_date,
        wh.occasion_id,
        wh.met_people,
        wh.rating,
        wh.location,
        wh.notes,
        oc.name as occasion_name
      FROM wear_history wh
      LEFT JOIN occasions oc ON wh.occasion_id = oc.id
      WHERE wh.user_id = $1
        AND wh.outfit_id = $2
        AND wh.worn_date >= CURRENT_DATE - INTERVAL '6 months'
      ORDER BY wh.worn_date DESC 
      LIMIT 20
    `;

    const records = await sql(query, [session.user.id.toString(), outfit_id]);

    // 筛选重复记录
    const duplicateRecordsMap = new Map();

    records.forEach((record) => {
      let isDuplicate = false;
      let reason = [];

      // 条件1: 相同场合
      if (occasion_id && record.occasion_id === occasion_id) {
        isDuplicate = true;
        reason.push("相同场合");
      }

      // 条件2: 有相同见面人员
      if (met_people && met_people.length > 0 && record.met_people) {
        try {
          const recordPeople = JSON.parse(record.met_people);
          if (Array.isArray(recordPeople)) {
            const hasCommonPeople = met_people.some((person) =>
              recordPeople.some(
                (p) => p.toLowerCase().trim() === person.toLowerCase().trim(),
              ),
            );

            if (hasCommonPeople) {
              isDuplicate = true;
              // 找出共同的人
              const commonPeople = met_people.filter((person) =>
                recordPeople.some(
                  (p) => p.toLowerCase().trim() === person.toLowerCase().trim(),
                ),
              );
              reason.push(`见过 ${commonPeople.join("、")}`);
            }
          }
        } catch (e) {
          // JSON解析失败，忽略
        }
      }

      // 如果满足任一条件，加入重复记录
      if (isDuplicate) {
        duplicateRecordsMap.set(record.id, {
          ...record,
          duplicate_reason: reason.join(" + "),
        });
      }
    });

    const duplicateRecords = Array.from(duplicateRecordsMap.values());

    // 解析 met_people JSON
    const formattedRecords = duplicateRecords.map((record) => ({
      ...record,
      met_people: record.met_people ? JSON.parse(record.met_people) : [],
    }));

    return Response.json({
      has_duplicates: formattedRecords.length > 0,
      duplicate_records: formattedRecords,
      message:
        formattedRecords.length > 0
          ? `在过去6个月内找到 ${formattedRecords.length} 条相似记录`
          : "未发现重复穿搭",
    });
  } catch (error) {
    console.error("Error checking duplicate wear:", error);
    return Response.json(
      { error: "检测重复失败", details: error.message },
      { status: 500 },
    );
  }
}
