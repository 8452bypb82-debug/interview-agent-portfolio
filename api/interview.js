export default async function handler(req, res) {
  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, x-access-code");
    return res.status(204).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "只支持 POST 请求" });
  }

  try {
    const apiKey = process.env.DEEPSEEK_API_KEY;
    const accessCode = process.env.ACCESS_CODE;

    if (!apiKey) {
      return res.status(500).json({
        error: "服务端还没有配置 DEEPSEEK_API_KEY"
      });
    }

    if (accessCode && req.headers["x-access-code"] !== accessCode) {
      return res.status(401).json({
        error: "访问密码不正确"
      });
    }

    const { company, role, jd, resume, seniority, style } = req.body || {};

    if (!company || !role || !jd || !resume) {
      return res.status(400).json({
        error: "请填写面试公司、面试岗位、岗位 JD 和简历"
      });
    }

    const prompt = buildPrompt({ company, role, jd, resume, seniority, style });

    const response = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [
          {
            role: "system",
            content: "你是严谨的中文面试官、招聘专家和职业辅导师。你只能输出合法 JSON，不要输出 Markdown。"
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.55,
        response_format: {
          type: "json_object"
        }
      })
    });

    if (!response.ok) {
      const detail = await response.text();
      return res.status(response.status).json({
        error: "DeepSeek API 调用失败",
        detail
      });
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      return res.status(500).json({
        error: "DeepSeek 没有返回内容"
      });
    }

    const parsed = safeJsonParse(content);
    return res.status(200).json(parsed);
  } catch (error) {
    return res.status(500).json({
      error: "服务器处理失败",
      detail: error.message
    });
  }
}

function buildPrompt(input) {
  return `
请根据用户提供的信息，生成一个适合公开作品集展示的“AI 面试模拟器”结果。

面试公司：${input.company}
面试岗位：${input.role}
面试级别：${input.seniority || "中级"}
面试风格：${input.style || "综合面"}

岗位 JD：
${input.jd}

候选人简历：
${input.resume}

要求：
1. 使用中文。
2. 不要编造未提供的具体公司财务、组织架构、内部项目、内部数据。
3. 公司介绍可以基于公司名称、岗位和 JD 做“面试准备视角”的概述。
4. 问题要像真实面试官提问，能体现追问深度。
5. 参考回答要结合候选人简历，不要写成空泛模板。
6. 必须严格返回 JSON，不要输出 Markdown，不要添加额外解释。

返回 JSON 结构：
{
  "companyIntro": "公司介绍",
  "roleIntro": "岗位介绍和能力画像",
  "matchHighlights": ["简历和 JD 的匹配亮点"],
  "risks": ["候选人可能被追问的风险点或短板"],
  "questionCategories": [
    {
      "category": "问题类别",
      "questions": [
        {
          "question": "面试官问题",
          "intent": "考察意图",
          "referenceAnswer": "候选人参考回答",
          "followUps": ["可能追问1", "可能追问2"]
        }
      ]
    }
  ],
  "mockInterview": [
    {
      "interviewer": "面试官提问",
      "candidateAnswer": "候选人参考回答",
      "coachNote": "回答建议"
    }
  ],
  "prepSuggestions": ["面试准备建议"]
}

问题类别至少包括：
自我介绍与动机、岗位理解、专业能力、项目经历深挖、业务案例、协作沟通、短板压力追问。
`;
}

function safeJsonParse(text) {
  try {
    return JSON.parse(text);
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) {
      throw new Error("模型返回内容不是合法 JSON");
    }
    return JSON.parse(match[0]);
  }
}
