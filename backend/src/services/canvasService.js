import axios from 'axios';

class CanvasService {
  constructor(accessToken, baseUrl = 'https://canvas.instructure.com') {
    this.accessToken = accessToken;
    this.baseUrl = baseUrl;
    this.apiBase = `${baseUrl}/api/v1`;
  }

  // Helper method for Canvas API requests
  async makeRequest(endpoint, method = 'GET', data = null) {
    try {
      const config = {
        method,
        url: `${this.apiBase}${endpoint}`,
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json',
        },
      };

      if (data) {
        config.data = data;
      }

      const response = await axios(config);
      return response.data;
    } catch (error) {
      console.error(`Canvas API Error [${endpoint}]:`, error.response?.data || error.message);
      throw new Error(error.response?.data?.message || 'Canvas API request failed');
    }
  }

  // Get current user info
  async getCurrentUser() {
    return this.makeRequest('/users/self');
  }

  // Get all enrolled courses
  async getCourses() {
    const courses = await this.makeRequest(
      '/courses?enrollment_state=active&include[]=syllabus_body&include[]=total_students&per_page=100'
    );
    return courses.filter((course) => !course.access_restricted_by_date);
  }

  // Get specific course
  async getCourse(courseId) {
    return this.makeRequest(`/courses/${courseId}?include[]=syllabus_body`);
  }

  // Get course modules
  async getModules(courseId) {
    return this.makeRequest(`/courses/${courseId}/modules?include[]=items&per_page=100`);
  }

  // Get specific module
  async getModule(courseId, moduleId) {
    return this.makeRequest(`/courses/${courseId}/modules/${moduleId}?include[]=items`);
  }

  // Get module items
  async getModuleItems(courseId, moduleId) {
    return this.makeRequest(`/courses/${courseId}/modules/${moduleId}/items?per_page=100`);
  }

  // Get course files
  async getFiles(courseId) {
    return this.makeRequest(`/courses/${courseId}/files?per_page=100`);
  }

  // Get file content
  async getFileContent(fileId) {
    const fileInfo = await this.makeRequest(`/files/${fileId}`);
    
    if (fileInfo.url) {
      const response = await axios.get(fileInfo.url, {
        responseType: 'arraybuffer',
      });
      return {
        content: response.data,
        contentType: fileInfo['content-type'],
        filename: fileInfo.filename,
      };
    }
    
    return null;
  }

  // Get course assignments
  async getAssignments(courseId) {
    return this.makeRequest(`/courses/${courseId}/assignments?per_page=100`);
  }

  // Get upcoming assignments
  async getUpcomingAssignments(courseId) {
    const now = new Date().toISOString();
    return this.makeRequest(
      `/courses/${courseId}/assignments?order_by=due_at&per_page=50&bucket=upcoming`
    );
  }

  // Get course pages
  async getPages(courseId) {
    return this.makeRequest(`/courses/${courseId}/pages?per_page=100`);
  }

  // Get specific page
  async getPage(courseId, pageUrl) {
    return this.makeRequest(`/courses/${courseId}/pages/${pageUrl}`);
  }

  // Get course calendar events
  async getCalendarEvents(startDate, endDate) {
    const params = new URLSearchParams({
      start_date: startDate,
      end_date: endDate,
      per_page: 100,
    });
    return this.makeRequest(`/calendar_events?${params.toString()}`);
  }

  // Get course-specific calendar events
  async getCourseCalendarEvents(courseId, startDate, endDate) {
    const params = new URLSearchParams({
      context_codes: [`course_${courseId}`],
      start_date: startDate,
      end_date: endDate,
      per_page: 100,
    });
    return this.makeRequest(`/calendar_events?${params.toString()}`);
  }

  // Get announcements
  async getAnnouncements(courseId) {
    return this.makeRequest(
      `/courses/${courseId}/discussion_topics?only_announcements=true&per_page=50`
    );
  }

  // Search for today's content by analyzing modules and syllabus
  async findTodaysContent(courseId) {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      // Get modules and course info in parallel
      const [modules, course, assignments, calendarEvents] = await Promise.all([
        this.getModules(courseId),
        this.getCourse(courseId),
        this.getUpcomingAssignments(courseId),
        this.getCourseCalendarEvents(
          courseId,
          today.toISOString(),
          tomorrow.toISOString()
        ),
      ]);

      // Find relevant module based on date or sequence
      let relevantModule = null;
      let relevantItems = [];

      for (const module of modules) {
        // Check if module has items for today
        if (module.items && module.items.length > 0) {
          for (const item of module.items) {
            const itemDate = item.content_details?.due_at || item.content_details?.unlock_at;
            if (itemDate) {
              const date = new Date(itemDate);
              if (date >= today && date < tomorrow) {
                relevantModule = module;
                relevantItems.push(item);
              }
            }
          }
        }
      }

      // If no date-based match, use the first incomplete module
      if (!relevantModule && modules.length > 0) {
        relevantModule = modules.find((m) => m.state !== 'completed') || modules[0];
        if (relevantModule && relevantModule.items) {
          relevantItems = relevantModule.items.slice(0, 5); // Get first 5 items
        }
      }

      return {
        module: relevantModule,
        items: relevantItems,
        assignments: assignments.filter((a) => {
          const dueDate = new Date(a.due_at);
          return dueDate >= today && dueDate < tomorrow;
        }),
        events: calendarEvents,
        syllabus: course.syllabus_body,
      };
    } catch (error) {
      console.error('Error finding today\'s content:', error);
      return null;
    }
  }
}

export default CanvasService;

