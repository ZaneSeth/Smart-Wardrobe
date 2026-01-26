import { supabaseAdmin } from "@/utils/supabase";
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

    const userId = session.user.id;

    // 使用 RPC 函数获取相关记录
    const { data: records, error: recordsError } = await supabaseAdmin.rpc(
      "check_duplicate_wear_records",
      {
        p_user_id: userId,
        p_outfit_id: outfit_id,
      }
    );

    if (recordsError) {
      console.error("Error checking duplicate:", recordsError);
      throw recordsError;
    }

    // 在应用层筛选重复记录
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
          // met_people 在数据库中已经是 JSONB，Supabase 会自动解析为对象/数组
          const recordPeople = Array.isArray(record.met_people)
            ? record.met_people
            : [];

          if (recordPeople.length > 0) {
            const hasCommonPeople = met_people.some((person) =>
              recordPeople.some(
                (p) =>
                  typeof p === "string" &&
                  p.toLowerCase().trim() === person.toLowerCase().trim()
              )
            );

            if (hasCommonPeople) {
              isDuplicate = true;
              // 找出共同的人
              const commonPeople = met_people.filter((person) =>
                recordPeople.some(
                  (p) =>
                    typeof p === "string" &&
                    p.toLowerCase().trim() === person.toLowerCase().trim()
                )
              );
              reason.push(`见过 ${commonPeople.join("、")}`);
            }
          }
        } catch (e) {
          // JSON解析失败，忽略
          console.warn("Error parsing met_people:", e);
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

    // 确保 met_people 格式正确（已经是 JSONB，Supabase 会自动处理）
    const formattedRecords = duplicateRecords.map((record) => ({
      ...record,
      met_people: record.met_people || [],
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
      { status: 500 }
    );
  }
}
