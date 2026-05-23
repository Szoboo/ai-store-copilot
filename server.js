import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());

// Serve static files from 'dist' directory
app.use(express.static(path.join(__dirname, 'dist')));

// Mock fallback logic based on keywords
function getFallbackResponse(userMessage) {
  const msg = userMessage.toLowerCase();
  
  if (msg.includes('피크') || msg.includes('인력') || msg.includes('근무') || msg.includes('스케줄') || msg.includes('1')) {
    return {
      summary: "피크타임 밀집 시간대 근무 스케줄 최적 조정 권장",
      priority: "보통",
      category: "인력",
      actionItems: [
        {
          title: "점심 피크타임(12:00 ~ 13:00) 1인 서포터 긴급 추가 배치",
          reason: "날씨 및 인근 이벤트 조건 분석 결과, 내점 고객이 평시 대비 30% 증가하여 대기 정체 예상",
          expectedEffect: "고객 평균 대기 시간 12분 단축 및 회전율 개선"
        }
      ],
      managerMessage: "점주님, 오늘 피크타임 고객 밀집지수가 다소 상승할 것으로 예상됩니다. 12시에서 13시 사이에 파트타이머 스케줄을 재조정하거나 서포터를 추가 배치하면 결제 대기 병목을 효과적으로 해소하고 매출 기회를 극대화할 수 있습니다.",
      confidence: 0.94
    };
  }
  
  if (msg.includes('폐기') || msg.includes('소모') || msg.includes('유통기한') || msg.includes('2')) {
    return {
      summary: "유통기한 임박 신선식품 손실 최소화 조치",
      priority: "높음",
      category: "폐기",
      actionItems: [
        {
          title: "소비기한 6시간 미만 신선 제품군 POS 가격 인하 정책 반영",
          reason: "베이컨 크림 샌드위치 등 4종 상품의 폐기 리스크 가치가 25,600원으로 집계됨",
          expectedEffect: "미판매 전액 유실 방지 및 오늘 총 폐기 손실액 80% 절감 가능"
        }
      ],
      managerMessage: "점주님, 현재 유통기한이 임박한 즉석식품 및 신선식품들이 방치될 경우 25,600원의 직접적인 폐기 손실이 발생합니다. 대시보드 내 POS 정책 반영 모듈을 통해 해당 품목들에 대해 즉시 20%~50% 타임 세일을 적용하시는 것을 권장합니다.",
      confidence: 0.97
    };
  }
  
  if (msg.includes('리뷰') || msg.includes('voc') || msg.includes('불만') || msg.includes('답변') || msg.includes('3')) {
    return {
      summary: "신규 VOC 감정 분석 결과 부정 피드백 자동 대응",
      priority: "높음",
      category: "VOC",
      actionItems: [
        {
          title: "김지현 고객의 삼각김밥 매대 오표기 관련 불만 사항 AI 추천 답변 즉시 등록",
          reason: "고객 감정 지수 '부정(ANGRY)' 감지. 신속한 대응이 없을 경우 단골 고객 이탈 가능성 존재",
          expectedEffect: "답변 소요 시간 90% 단축 및 매장 서비스 성실도 점수 제고"
        }
      ],
      managerMessage: "점주님, 최근 등록된 리뷰 중 삼각김밥 매대의 가격 정보 표기 지연과 관련된 부정적인 단골 고객의 피드백이 감지되었습니다. AI 분석 모듈이 생성한 진정성 있는 해명 답변 스크립트를 즉시 확인하고 등록하시면 서비스 불만을 빠르게 진화할 수 있습니다.",
      confidence: 0.91
    };
  }
  
  if (msg.includes('발주') || msg.includes('재고') || msg.includes('추천') || msg.includes('4')) {
    return {
      summary: "품절 방지를 위한 기상 특수 반영 발주 승인 권장",
      priority: "높음",
      category: "발주",
      actionItems: [
        {
          title: "신라면 큰사발 및 부침가루 AI 보충 권장량 일괄 승인",
          reason: "오후 강수 확률 90% 이상 예보에 따른 컵라면 및 부침 부재료 소비량 급증 분석",
          expectedEffect: "핵심 품목 품절 제로화 및 예상 기회손실 매출 약 185,000원 보장"
        }
      ],
      managerMessage: "점주님, 오후에 비가 내릴 확률이 매우 높음에 따라 컵라면과 부침가루 품목의 재고 바닥 임계값에 도달할 예정입니다. AI 발주 추천 탭으로 이동하셔서 추천된 수량만큼 물류 유통 승인을 실행해 주시기 바랍니다.",
      confidence: 0.98
    };
  }

  // Default: 브리핑 / 요약 / 5번 / 기타
  return {
    summary: "금일 기상 시나리오 및 매장 운영 종합 브리핑",
    priority: "보통",
    category: "종합",
    actionItems: [
      {
        title: "날씨 맞춤형 발주 추천 승인 및 폐기 정책 적시 실행",
        reason: "오후 국지성 호우 예보로 인한 식음료 수요 변화 및 퇴근길 내점 패턴 변동 예측",
        expectedEffect: "기회손실 방지 및 폐기 위험 액수 최소화 통합 달성"
      },
      {
        title: "피크타임(18:00 ~ 20:00) 퇴근 인파 대비 매대 정비",
        reason: "강우 시 배달 주문 상승에 따른 포장대 및 동선 확보 필요",
        expectedEffect: "혼잡 시간대 결제 대기 지연율 15% 감소"
      }
    ],
    managerMessage: "점주님, 오늘 매장은 오후 비 예보의 영향을 다소 받게 됩니다. 현재 안전 재고 상태는 양호하지만 컵라면 및 우산류의 수요가 퇴근길에 집중될 수 있습니다. 대시보드의 실행 큐를 확인하시고 폐기 정책 및 추천 발주를 순서대로 적용해 매장 운영을 최적화해 주세요.",
    confidence: 0.95
  };
}

// POST /api/ai-consult
app.post('/api/ai-consult', async (req, res) => {
  const { userMessage, storeContext } = req.body;
  
  if (!userMessage) {
    return res.status(400).json({ error: "userMessage is required" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    console.log("No GEMINI_API_KEY found, returning mock fallback response.");
    return res.json(getFallbackResponse(userMessage));
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    
    const systemInstruction = `
You are a brilliant AI Convenience Store Copilot. Your role is to consult store managers on inventory order recommendations, staff scheduling optimizations, waste risk controls, and customer VOC resolutions based on context.
You MUST output your response strictly in the following JSON structure and no other text:
{
  "summary": "One sentence summary of today's operation guidance in Korean",
  "priority": "높음" or "보통" or "낮음",
  "category": "발주" or "인력" or "폐기" or "VOC" or "종합",
  "actionItems": [
    {
      "title": "Short title of what to do in Korean",
      "reason": "Specific reason why this is recommended based on the provided context in Korean",
      "expectedEffect": "Quantified expected business effect in Korean"
    }
  ],
  "managerMessage": "Natural, polite, and encouraging tone explanation directed to the store manager in Korean",
  "confidence": 0.95
}
Do not use markdown code block wrappers in your output. Just output pure JSON.
`;

    const prompt = `
User Message: "${userMessage}"

Store Current Context:
- Weather & Event Scenario: ${storeContext?.weather || 'Normal'}
- Total Sales Today: ${storeContext?.totalSalesToday || 1280000} Won
- Total Customers Today: ${storeContext?.totalCustomersToday || 380} people
- Current Pending Shortage Item Count: ${storeContext?.shortageItemsCount || 0} items
- Current Pending Urgent Waste Count: ${storeContext?.urgentWasteCount || 0} items
- Is Staff Schedule Optimized: ${storeContext?.isOptimized ? 'Yes' : 'No'}
- Weather-specific Notes: ${storeContext?.weatherNotes || 'Normal weekday sequence.'}

Please evaluate the request and provide specific retail operations advice in JSON format.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json'
      }
    });

    const responseText = response.text || '';
    // Strip code block markers if the model accidentally included them
    let cleanJsonText = responseText.trim();
    if (cleanJsonText.startsWith('```json')) {
      cleanJsonText = cleanJsonText.substring(7);
    }
    if (cleanJsonText.endsWith('```')) {
      cleanJsonText = cleanJsonText.substring(0, cleanJsonText.length - 3);
    }
    cleanJsonText = cleanJsonText.trim();

    const parsedJson = JSON.parse(cleanJsonText);
    res.json(parsedJson);

  } catch (error) {
    console.error("Gemini API call failed, falling back to mock response:", error);
    res.json(getFallbackResponse(userMessage));
  }
});

// Single Page Application routing (fallback to index.html)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server is running on http://0.0.0.0:${PORT}`);
});
