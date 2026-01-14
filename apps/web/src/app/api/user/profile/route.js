import sql from "@/app/api/utils/sql";
import { auth } from "@/auth";

// 获取用户资料
export async function GET() {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "未授权" }, { status: 401 });
    }

    const userId = session.user.id;

    // 从 auth_users 表获取基本信息
    const authUsers = await sql`
      SELECT id, name, email, image 
      FROM auth_users 
      WHERE id = ${userId} 
      LIMIT 1
    `;

    if (!authUsers || authUsers.length === 0) {
      return Response.json({ error: "用户不存在" }, { status: 404 });
    }

    const authUser = authUsers[0];

    // 从 user_profiles 表获取扩展信息
    const profiles = await sql`
      SELECT username, bio, avatar_url, preferences, created_at, updated_at
      FROM user_profiles
      WHERE user_id = ${userId}
      LIMIT 1
    `;

    const profile = profiles && profiles.length > 0 ? profiles[0] : null;

    // 合并数据
    const user = {
      id: authUser.id,
      email: authUser.email,
      name: authUser.name,
      image: authUser.image,
      username: profile?.username || null,
      bio: profile?.bio || null,
      avatar_url: profile?.avatar_url || authUser.image,
      preferences: profile?.preferences || {},
      profile_created_at: profile?.created_at || null,
      profile_updated_at: profile?.updated_at || null,
    };

    return Response.json({ user });
  } catch (err) {
    console.error("GET /api/user/profile 错误:", err);
    return Response.json({ error: "服务器内部错误" }, { status: 500 });
  }
}

// 更新用户资料
export async function PUT(request) {
  try {
    const session = await auth();
    if (!session || !session.user?.id) {
      return Response.json({ error: "未授权" }, { status: 401 });
    }

    const userId = session.user.id;
    const body = await request.json();
    const { username, bio, avatar_url, preferences } = body || {};

    // 检查用户资料是否已存在
    const existingProfiles = await sql`
      SELECT id FROM user_profiles WHERE user_id = ${userId} LIMIT 1
    `;

    if (existingProfiles && existingProfiles.length > 0) {
      // 更新现有资料
      const setClauses = [];
      const values = [];
      let paramCounter = 1;

      if (typeof username === "string" && username.trim().length > 0) {
        // 检查用户名是否已被占用
        const duplicateCheck = await sql`
          SELECT id FROM user_profiles 
          WHERE username = ${username.trim()} 
          AND user_id != ${userId}
          LIMIT 1
        `;

        if (duplicateCheck && duplicateCheck.length > 0) {
          return Response.json({ error: "该用户名已被占用" }, { status: 400 });
        }

        setClauses.push(`username = $${paramCounter++}`);
        values.push(username.trim());
      }

      if (typeof bio === "string") {
        setClauses.push(`bio = $${paramCounter++}`);
        values.push(bio.trim());
      }

      if (typeof avatar_url === "string") {
        setClauses.push(`avatar_url = $${paramCounter++}`);
        values.push(avatar_url);
      }

      if (preferences && typeof preferences === "object") {
        setClauses.push(`preferences = $${paramCounter++}`);
        values.push(JSON.stringify(preferences));
      }

      if (setClauses.length === 0) {
        return Response.json({ error: "没有需要更新的字段" }, { status: 400 });
      }

      // 添加 updated_at
      setClauses.push(`updated_at = CURRENT_TIMESTAMP`);

      const updateQuery = `
        UPDATE user_profiles 
        SET ${setClauses.join(", ")} 
        WHERE user_id = $${paramCounter}
        RETURNING username, bio, avatar_url, preferences, updated_at
      `;

      const updated = await sql(updateQuery, [...values, userId]);
      return Response.json({ profile: updated[0] });
    } else {
      // 创建新资料
      const insertData = {
        user_id: userId,
        username: username?.trim() || null,
        bio: bio?.trim() || null,
        avatar_url: avatar_url || null,
        preferences: preferences ? JSON.stringify(preferences) : "{}",
      };

      // 检查用户名是否已被占用
      if (insertData.username) {
        const duplicateCheck = await sql`
          SELECT id FROM user_profiles 
          WHERE username = ${insertData.username}
          LIMIT 1
        `;

        if (duplicateCheck && duplicateCheck.length > 0) {
          return Response.json({ error: "该用户名已被占用" }, { status: 400 });
        }
      }

      const inserted = await sql`
        INSERT INTO user_profiles (user_id, username, bio, avatar_url, preferences)
        VALUES (${insertData.user_id}, ${insertData.username}, ${insertData.bio}, ${insertData.avatar_url}, ${insertData.preferences}::jsonb)
        RETURNING username, bio, avatar_url, preferences, created_at, updated_at
      `;

      return Response.json({ profile: inserted[0] });
    }
  } catch (err) {
    console.error("PUT /api/user/profile 错误:", err);
    return Response.json({ error: "服务器内部错误" }, { status: 500 });
  }
}
