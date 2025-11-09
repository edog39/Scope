import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

class AIService {
  // Generate daily rundown summary for a course
  async generateDailySummary(courseData) {
    try {
      const {
        courseName,
        module,
        items,
        assignments,
        events,
        syllabus,
        files,
      } = courseData;

      // Build context from available data
      let contextParts = [`Course: ${courseName}\n`];

      if (module) {
        contextParts.push(`Current Module: ${module.name}\n`);
      }

      if (syllabus) {
        const syllabusText = this.extractTextFromHTML(syllabus);
        const relevantSyllabusSection = this.findTodaysContentInSyllabus(syllabusText);
        if (relevantSyllabusSection) {
          contextParts.push(`Syllabus content:\n${relevantSyllabusSection}\n`);
        }
      }

      if (items && items.length > 0) {
        contextParts.push(`Today's materials:\n`);
        items.forEach((item) => {
          contextParts.push(`- ${item.title} (${item.type})\n`);
        });
      }

      if (assignments && assignments.length > 0) {
        contextParts.push(`\nAssignments due today:\n`);
        assignments.forEach((assignment) => {
          contextParts.push(`- ${assignment.name}\n`);
        });
      }

      if (events && events.length > 0) {
        contextParts.push(`\nScheduled events:\n`);
        events.forEach((event) => {
          contextParts.push(`- ${event.title}\n`);
        });
      }

      if (files && files.length > 0) {
        contextParts.push(`\nRecent files:\n`);
        files.slice(0, 5).forEach((file) => {
          contextParts.push(`- ${file.display_name}\n`);
        });
      }

      const context = contextParts.join('');

      // Generate summary using GPT
      const prompt = `You are an AI assistant helping college students prepare for their classes. 
Based on the following course information, generate a concise daily rundown that includes:

1. The main topic being covered today
2. Three key takeaways or concepts to focus on
3. Any reading ranges or specific materials to review
4. A brief 2-3 sentence summary

Be specific, actionable, and student-friendly. If information is limited, make reasonable inferences based on the course context.

${context}

Format your response as JSON with the following structure:
{
  "topic": "Main topic for today",
  "keyTakeaways": ["Takeaway 1", "Takeaway 2", "Takeaway 3"],
  "readingRange": "Pages or chapters to review",
  "summary": "Brief 2-3 sentence overview"
}`;

      const response = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-4',
        messages: [
          {
            role: 'system',
            content: 'You are a helpful academic assistant that creates concise, actionable daily summaries for college students.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 500,
        response_format: { type: 'json_object' },
      });

      const summaryData = JSON.parse(response.choices[0].message.content);

      return {
        topic: summaryData.topic || 'Content review',
        keyTakeaways: summaryData.keyTakeaways || [],
        readingRange: summaryData.readingRange || null,
        summary: summaryData.summary || 'Review today\'s materials and prepare for class.',
        confidence: this.calculateConfidence(courseData),
      };
    } catch (error) {
      console.error('Error generating AI summary:', error);
      
      // Fallback to basic summary
      return this.generateFallbackSummary(courseData);
    }
  }

  // Generate a fallback summary when AI fails
  generateFallbackSummary(courseData) {
    const { courseName, module, items, assignments } = courseData;

    let topic = 'Class session';
    let summary = `Prepare for today's ${courseName} class.`;
    let keyTakeaways = [];

    if (module) {
      topic = module.name;
      summary = `Today's module: ${module.name}`;
    }

    if (items && items.length > 0) {
      keyTakeaways.push(`Review ${items.length} material(s)`);
      if (items[0].title) {
        topic = items[0].title;
      }
    }

    if (assignments && assignments.length > 0) {
      keyTakeaways.push(`${assignments.length} assignment(s) due today`);
    }

    keyTakeaways.push('Attend class prepared');

    return {
      topic,
      keyTakeaways: keyTakeaways.slice(0, 3),
      readingRange: null,
      summary,
      confidence: 0.5,
    };
  }

  // Extract text from HTML (simple version)
  extractTextFromHTML(html) {
    if (!html) return '';
    return html
      .replace(/<[^>]*>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // Find today's content in syllabus based on date or week
  findTodaysContentInSyllabus(syllabusText) {
    const today = new Date();
    const lines = syllabusText.split('\n');
    
    // Look for date patterns or week indicators
    const datePatterns = [
      /\b(0?[1-9]|1[0-2])[\/\-](0?[1-9]|[12][0-9]|3[01])\b/, // MM/DD
      /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* \d{1,2}\b/i, // Month DD
      /Week \d+/i,
    ];

    let relevantSection = '';
    let foundToday = false;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      
      // Simple heuristic: look for current week or recent dates
      if (line.match(/Week \d+/i) || datePatterns.some(p => line.match(p))) {
        relevantSection = lines.slice(i, Math.min(i + 10, lines.length)).join('\n');
        break;
      }
    }

    return relevantSection || syllabusText.slice(0, 500);
  }

  // Calculate confidence score based on available data
  calculateConfidence(courseData) {
    let score = 0;
    const { module, items, assignments, events, syllabus, files } = courseData;

    if (module) score += 0.3;
    if (items && items.length > 0) score += 0.25;
    if (syllabus) score += 0.15;
    if (assignments && assignments.length > 0) score += 0.15;
    if (events && events.length > 0) score += 0.1;
    if (files && files.length > 0) score += 0.05;

    return Math.min(score, 1.0);
  }

  // Generate a notification message
  generateNotificationMessage(summaries) {
    if (summaries.length === 0) {
      return {
        title: 'Good morning!',
        body: 'No classes scheduled for today.',
      };
    }

    if (summaries.length === 1) {
      return {
        title: `Today: ${summaries[0].courseName}`,
        body: summaries[0].topic,
      };
    }

    return {
      title: `Your Scope Rundown (${summaries.length} classes)`,
      body: `${summaries[0].courseName}, ${summaries[1].courseName}${
        summaries.length > 2 ? ` and ${summaries.length - 2} more` : ''
      }`,
    };
  }
}

export default new AIService();

