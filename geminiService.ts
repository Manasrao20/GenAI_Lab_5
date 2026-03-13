
import { GoogleGenAI, Type } from "@google/genai";
import { Subject, StudyPlan } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function generateStudyPlan(
  subjects: Subject[],
  dailyHours: number,
  additionalNotes: string
): Promise<StudyPlan> {
  const subjectsPrompt = subjects.map(s => (
    `- Subject: ${s.name}, Exam Date: ${s.examDate}, Priority: ${s.priority}, Difficulty: ${s.difficulty}, Syllabus: ${s.syllabus.join(', ')}`
  )).join('\n');

  const prompt = `
    Create a comprehensive, day-by-day study plan for a student based on these subjects:
    ${subjectsPrompt}

    Constraints:
    - Daily available study time: ${dailyHours} hours.
    - Additional context: ${additionalNotes}
    - Current date: ${new Date().toLocaleDateString()}
    - Start the plan from tomorrow.
    - Ensure logical progression (concepts before advanced topics).
    - Include regular revision slots every 3-4 days.
    - Include mock test schedules nearing the exam dates.

    Generate a detailed JSON structure.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          days: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                date: { type: Type.STRING, description: "ISO Date string or YYYY-MM-DD" },
                isRevision: { type: Type.BOOLEAN },
                mockTest: { type: Type.BOOLEAN },
                tasks: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      content: { type: Type.STRING },
                      subjectId: { type: Type.STRING, description: "Optional subject ID if applicable" }
                    },
                    required: ["id", "content"]
                  }
                }
              },
              required: ["date", "tasks", "isRevision"]
            }
          }
        },
        required: ["days"]
      }
    }
  });

  const result = JSON.parse(response.text.trim());
  
  return {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    days: result.days.map((day: any) => ({
      ...day,
      tasks: day.tasks.map((task: any) => ({
        ...task,
        isCompleted: false
      }))
    }))
  };
}
