export function generateGDPRCodeSection() {
  return `
## 📋 GDPR实施代码示例

### 🔐 Cookie同意管理实现

#### React组件实现
\`\`\`javascript
// components/GDPR/CookieConsent.jsx
import { useState, useEffect } from 'react';

export default function CookieConsent() {
  const [showBanner, setShowBanner] = useState(false);
  const [preferences, setPreferences] = useState({
    essential: true,    // 必要cookie，不可关闭
    analytics: false,   // 分析cookie
    marketing: false,   // 营销cookie
    functional: false   // 功能性cookie
  });

  useEffect(() => {
    const consent = localStorage.getItem('cookie-consent');
    if (!consent) {
      setShowBanner(true);
    }
  }, []);

  const handleAcceptAll = () => {
    const fullConsent = {
      essential: true,
      analytics: true,
      marketing: true,
      functional: true,
      timestamp: new Date().toISOString(),
      version: "1.0"
    };
    
    localStorage.setItem('cookie-consent', JSON.stringify(fullConsent));
    initializeAnalytics(fullConsent);
    setShowBanner(false);
  };

  const handleSavePreferences = () => {
    const consent = {
      ...preferences,
      timestamp: new Date().toISOString(),
      version: "1.0"
    };
    
    localStorage.setItem('cookie-consent', JSON.stringify(consent));
    initializeAnalytics(consent);
    setShowBanner(false);
  };

  const initializeAnalytics = (consent) => {
    if (consent.analytics) {
      // 初始化Google Analytics
      gtag('consent', 'update', {
        'analytics_storage': 'granted'
      });
    }
    
    if (consent.marketing) {
      // 初始化营销工具
      gtag('consent', 'update', {
        'ad_storage': 'granted'
      });
    }
  };

  if (!showBanner) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-gray-900 text-white p-6 z-50">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex-1">
            <h3 className="text-lg font-semibold mb-2">Cookie设置</h3>
            <p className="text-sm text-gray-300">
              我们使用cookie来改善您的体验。您可以选择接受所有cookie或自定义设置。
              <a href="/privacy" className="text-blue-400 underline ml-1">
                了解更多
              </a>
            </p>
          </div>
          
          <div className="flex gap-3">
            <button
              onClick={() => setShowBanner(false)}
              className="px-4 py-2 text-gray-300 hover:text-white"
            >
              拒绝非必要
            </button>
            <button
              onClick={handleSavePreferences}
              className="px-4 py-2 bg-gray-700 text-white rounded hover:bg-gray-600"
            >
              自定义设置
            </button>
            <button
              onClick={handleAcceptAll}
              className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-500"
            >
              接受所有
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
\`\`\`

#### Next.js API路由 - 用户数据导出
\`\`\`javascript
// pages/api/gdpr/export-data.js
import { getServerSession } from 'next-auth';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const session = await getServerSession(req, res);
  if (!session?.user?.id) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const userId = session.user.id;

  try {
    // 收集用户所有数据
    const userData = {
      profile: null,
      clothing_items: [],
      outfits: [],
      favorites: [],
      activity_log: []
    };

    // 用户资料
    const { data: profile } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();
    userData.profile = profile;

    // 衣物数据
    const { data: clothingItems } = await supabase
      .from('clothing_items')
      .select('*')
      .eq('user_id', userId);
    userData.clothing_items = clothingItems;

    // 搭配数据
    const { data: outfits } = await supabase
      .from('outfits')
      .select('*')
      .eq('user_id', userId);
    userData.outfits = outfits;

    // 收藏数据
    const { data: favorites } = await supabase
      .from('favorites')
      .select('*')
      .eq('user_id', userId);
    userData.favorites = favorites;

    // 记录导出请求
    await supabase
      .from('gdpr_requests')
      .insert({
        user_id: userId,
        request_type: 'data_export',
        status: 'completed',
        created_at: new Date().toISOString()
      });

    // 生成JSON文件
    const exportData = {
      export_date: new Date().toISOString(),
      user_id: userId,
      data: userData
    };

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename="my-wardrobe-data.json"');
    res.status(200).json(exportData);

  } catch (error) {
    console.error('Data export error:', error);
    res.status(500).json({ error: 'Export failed' });
  }
}
\`\`\`

#### 账户删除功能
\`\`\`javascript
// pages/api/gdpr/delete-account.js
export default async function handler(req, res) {
  if (req.method !== 'DELETE') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const session = await getServerSession(req, res);
  if (!session?.user?.id) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const userId = session.user.id;
  const { confirmation } = req.body;

  if (confirmation !== 'DELETE_MY_ACCOUNT') {
    return res.status(400).json({ error: 'Invalid confirmation' });
  }

  try {
    // 开始事务
    const { error: deleteError } = await supabase.rpc('delete_user_account', {
      user_id: userId
    });

    if (deleteError) {
      throw deleteError;
    }

    // 记录删除请求
    await supabase
      .from('gdpr_requests')
      .insert({
        user_id: userId,
        request_type: 'account_deletion',
        status: 'completed',
        created_at: new Date().toISOString()
      });

    res.status(200).json({ 
      success: true, 
      message: 'Account successfully deleted' 
    });

  } catch (error) {
    console.error('Account deletion error:', error);
    res.status(500).json({ error: 'Deletion failed' });
  }
}
\`\`\`

---
`;
}
