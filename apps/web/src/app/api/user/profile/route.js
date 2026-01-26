import { supabaseAdmin } from "@/utils/supabase";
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
    const { data: authUsers, error: authError } = await supabaseAdmin
      .from('auth_users')
      .select('id, name, email, image')
      .eq('id', userId)
      .limit(1)
      .single();

    if (authError || !authUsers) {
      return Response.json({ error: "用户不存在" }, { status: 404 });
    }

    // 从 user_profiles 表获取扩展信息
    const { data: profile, error: profileError } = await supabaseAdmin
      .from('user_profiles')
      .select('username, bio, avatar_url, preferences, created_at, updated_at')
      .eq('user_id', userId)
      .limit(1)
      .maybeSingle();

    // 合并数据
    const user = {
      id: authUsers.id,
      email: authUsers.email,
      name: authUsers.name,
      image: authUsers.image,
      username: profile?.username || null,
      bio: profile?.bio || null,
      avatar_url: profile?.avatar_url || authUsers.image,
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
    const { data: existingProfile } = await supabaseAdmin
      .from('user_profiles')
      .select('id')
      .eq('user_id', userId)
      .limit(1)
      .maybeSingle();

    if (existingProfile) {
      // 更新现有资料
      const setClauses = [];
      const values = [];
      let paramCounter = 1;

      // 构建更新对象
      const updateData = {};

      if (typeof username === "string" && username.trim().length > 0) {
        // 检查用户名是否已被占用
        const { data: duplicateCheck } = await supabaseAdmin
          .from('user_profiles')
          .select('id')
          .eq('username', username.trim())
          .neq('user_id', userId)
          .limit(1)
          .maybeSingle();

        if (duplicateCheck) {
          return Response.json({ error: "该用户名已被占用" }, { status: 400 });
        }

        updateData.username = username.trim();
      }

      if (typeof bio === "string") {
        updateData.bio = bio.trim();
      }

      if (typeof avatar_url === "string") {
        updateData.avatar_url = avatar_url;
      }

      if (preferences && typeof preferences === "object") {
        updateData.preferences = preferences;
      }

      if (Object.keys(updateData).length === 0) {
        return Response.json({ error: "没有需要更新的字段" }, { status: 400 });
      }

      // 更新资料
      const { data: updated, error: updateError } = await supabaseAdmin
        .from('user_profiles')
        .update(updateData)
        .eq('user_id', userId)
        .select('username, bio, avatar_url, preferences, updated_at')
        .single();

      if (updateError) {
        throw updateError;
      }

      return Response.json({ profile: updated });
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
        const { data: duplicateCheck } = await supabaseAdmin
          .from('user_profiles')
          .select('id')
          .eq('username', insertData.username)
          .limit(1)
          .maybeSingle();

        if (duplicateCheck) {
          return Response.json({ error: "该用户名已被占用" }, { status: 400 });
        }
      }

      const { data: inserted, error: insertError } = await supabaseAdmin
        .from('user_profiles')
        .insert({
          user_id: insertData.user_id,
          username: insertData.username,
          bio: insertData.bio,
          avatar_url: insertData.avatar_url,
          preferences: insertData.preferences === "{}" ? {} : JSON.parse(insertData.preferences),
        })
        .select('username, bio, avatar_url, preferences, created_at, updated_at')
        .single();

      if (insertError) {
        throw insertError;
      }

      return Response.json({ profile: inserted });
    }
  } catch (err) {
    console.error("PUT /api/user/profile 错误:", err);
    return Response.json({ error: "服务器内部错误" }, { status: 500 });
  }
}
