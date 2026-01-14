import { generateMarkdownContent } from "./pdfMarkdownContent";

// 生成PDF
export async function generatePDF() {
  const markdownContent = generateMarkdownContent();

  const response = await fetch("/integrations/pdf-generation/markdown-to-pdf", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      markdown: markdownContent,
      styles: `
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 210mm;
            margin: 0 auto;
            padding: 20px;
          }
          h1 {
            color: #2563eb;
            border-bottom: 3px solid #2563eb;
            padding-bottom: 10px;
            margin-top: 30px;
          }
          h2 {
            color: #059669;
            margin-top: 25px;
            margin-bottom: 15px;
          }
          h3 {
            color: #dc2626;
            margin-top: 20px;
          }
          h4 {
            color: #7c2d12;
            margin-top: 15px;
          }
          .checklist {
            background: #f8fafc;
            padding: 15px;
            border-radius: 8px;
            margin: 10px 0;
          }
          code {
            background: #f1f5f9;
            padding: 2px 4px;
            border-radius: 3px;
            font-family: 'SF Mono', Monaco, 'Cascadia Code', monospace;
          }
          pre {
            background: #1e293b;
            color: #e2e8f0;
            padding: 15px;
            border-radius: 8px;
            overflow-x: auto;
          }
          blockquote {
            border-left: 4px solid #3b82f6;
            padding-left: 15px;
            margin: 15px 0;
            background: #eff6ff;
            padding: 10px 15px;
            border-radius: 0 8px 8px 0;
          }
          ul li {
            margin: 5px 0;
          }
          .priority-high {
            background: #fee2e2;
            border: 1px solid #fecaca;
            padding: 10px;
            border-radius: 6px;
            margin: 10px 0;
          }
          .priority-medium {
            background: #fef3c7;
            border: 1px solid #fde68a;
            padding: 10px;
            border-radius: 6px;
            margin: 10px 0;
          }
          .priority-low {
            background: #d1fae5;
            border: 1px solid #a7f3d0;
            padding: 10px;
            border-radius: 6px;
            margin: 10px 0;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin: 15px 0;
          }
          th, td {
            border: 1px solid #d1d5db;
            padding: 8px 12px;
            text-align: left;
          }
          th {
            background: #f9fafb;
            font-weight: 600;
          }
          @page {
            margin: 2cm;
            size: A4;
          }
        `,
    }),
  });

  if (!response.ok) {
    throw new Error("PDF生成失败");
  }

  return response.blob();
}

// 生成HTML格式
export function generateHTML() {
  const markdownContent = generateMarkdownContent();

  // 简单的markdown转HTML处理
  const htmlContent = markdownToHTML(markdownContent);

  const fullHTML = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>智能衣橱欧美市场上线指导手册</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 1000px;
            margin: 0 auto;
            padding: 20px;
            background: #f8fafc;
        }
        .container {
            background: white;
            padding: 40px;
            border-radius: 12px;
            box-shadow: 0 4px 20px rgba(0,0,0,0.1);
        }
        h1 {
            color: #2563eb;
            border-bottom: 3px solid #2563eb;
            padding-bottom: 15px;
            margin-top: 40px;
            margin-bottom: 25px;
            font-size: 2.2em;
        }
        h2 {
            color: #059669;
            margin-top: 35px;
            margin-bottom: 20px;
            font-size: 1.8em;
            border-left: 4px solid #059669;
            padding-left: 15px;
        }
        h3 {
            color: #dc2626;
            margin-top: 25px;
            margin-bottom: 15px;
            font-size: 1.4em;
        }
        h4 {
            color: #7c2d12;
            margin-top: 20px;
            margin-bottom: 12px;
            font-size: 1.2em;
        }
        h5 {
            color: #4338ca;
            margin-top: 15px;
            margin-bottom: 10px;
            font-size: 1.1em;
        }
        code {
            background: #f1f5f9;
            padding: 3px 6px;
            border-radius: 4px;
            font-family: 'SF Mono', Monaco, 'Cascadia Code', monospace;
            font-size: 0.9em;
        }
        pre {
            background: #1e293b;
            color: #e2e8f0;
            padding: 20px;
            border-radius: 8px;
            overflow-x: auto;
            margin: 15px 0;
        }
        pre code {
            background: none;
            padding: 0;
            color: #e2e8f0;
        }
        blockquote {
            border-left: 4px solid #3b82f6;
            padding: 15px 20px;
            margin: 20px 0;
            background: #eff6ff;
            border-radius: 0 8px 8px 0;
        }
        ul, ol {
            padding-left: 25px;
            margin: 10px 0;
        }
        li {
            margin: 8px 0;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin: 20px 0;
            font-size: 0.9em;
        }
        th, td {
            border: 1px solid #d1d5db;
            padding: 12px 15px;
            text-align: left;
        }
        th {
            background: #f9fafb;
            font-weight: 600;
            color: #374151;
        }
        tr:nth-child(even) {
            background: #f9fafb;
        }
        @media print {
            body { background: white; }
            .container { box-shadow: none; }
            pre { background: #f8f9fa !important; color: #333 !important; }
        }
        @media (max-width: 768px) {
            body { padding: 10px; }
            .container { padding: 20px; }
            h1 { font-size: 1.8em; }
            h2 { font-size: 1.5em; }
            table { font-size: 0.8em; }
            th, td { padding: 8px 10px; }
        }
    </style>
</head>
<body>
    <div class="container">
        ${htmlContent}
    </div>
    <script>
        document.addEventListener('keydown', function(e) {
            if (e.ctrlKey && e.key === 'p') {
                window.print();
            }
        });
    </script>
</body>
</html>`;

  return fullHTML;
}

// 生成纯文本格式
export function generatePlainText() {
  const markdownContent = generateMarkdownContent();

  // 基本的文本清理
  let text = markdownContent;

  // 移除代码块
  text = text.replace(/```[^`]*```/g, "");

  // 移除行内代码
  text = text.replace(/`[^`]*`/g, "");

  // 移除markdown格式
  text = text.replace(/\*\*([^*]*)\*\*/g, "$1");
  text = text.replace(/\*([^*]*)\*/g, "$1");
  text = text.replace(/#{1,6}\s*/g, "");
  text = text.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1");

  // 清理空行
  text = text.replace(/\n\s*\n\s*\n/g, "\n\n");
  text = text.replace(/^\s+/gm, "");

  return text.trim();
}

// 简单的Markdown转HTML函数
function markdownToHTML(markdown) {
  let html = markdown;

  // 代码块处理
  const codeBlocks = [];
  html = html.replace(/```([^`]*)```/g, (match, code) => {
    const index = codeBlocks.length;
    codeBlocks.push(code);
    return `__CODE_BLOCK_${index}__`;
  });

  // 基本格式转换
  html = html.replace(/^##### (.*$)/gm, "<h5>$1</h5>");
  html = html.replace(/^#### (.*$)/gm, "<h4>$1</h4>");
  html = html.replace(/^### (.*$)/gm, "<h3>$1</h3>");
  html = html.replace(/^## (.*$)/gm, "<h2>$1</h2>");
  html = html.replace(/^# (.*$)/gm, "<h1>$1</h1>");

  // 粗体和斜体
  html = html.replace(/\*\*([^*]*)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/\*([^*]*)\*/g, "<em>$1</em>");

  // 行内代码
  html = html.replace(/`([^`]*)`/g, "<code>$1</code>");

  // 链接
  html = html.replace(/\[([^\]]*)\]\(([^)]*)\)/g, '<a href="$2">$1</a>');

  // 列表
  html = html.replace(/^- (.*$)/gm, "<li>$1</li>");
  html = html.replace(/^□ (.*$)/gm, "<li>☐ $1</li>");

  // 段落
  html = html
    .split("\n\n")
    .map((para) => {
      if (
        para.includes("<h") ||
        para.includes("<li") ||
        para.includes("<pre") ||
        para.trim() === ""
      ) {
        return para;
      }
      return `<p>${para}</p>`;
    })
    .join("\n");

  // 恢复代码块
  codeBlocks.forEach((code, index) => {
    html = html.replace(
      `__CODE_BLOCK_${index}__`,
      `<pre><code>${code}</code></pre>`,
    );
  });

  return html;
}

export function downloadPDFBlob(
  blob,
  filename = "智能衣橱欧美市场上线指导手册.pdf",
) {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.style.display = "none";
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
}

// 下载HTML文件
export function downloadHTML() {
  const htmlContent = generateHTML();
  const blob = new Blob([htmlContent], { type: "text/html;charset=utf-8" });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.style.display = "none";
  a.href = url;
  a.download = "智能衣橱欧美市场上线指导手册.html";
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
}

// 下载纯文本文件
export function downloadPlainText() {
  const textContent = generatePlainText();
  const blob = new Blob([textContent], { type: "text/plain;charset=utf-8" });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.style.display = "none";
  a.href = url;
  a.download = "智能衣橱欧美市场上线指导手册.txt";
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
}
