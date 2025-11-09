import 'dart:convert';
import 'package:http/http.dart' as http;
import '../models/user.dart';
import '../models/course.dart';
import '../models/summary.dart';
import 'auth_service.dart';

class ApiService {
  static const String baseUrl = 'http://localhost:3000/api';
  final AuthService _authService = AuthService();

  Future<Map<String, String>> _getHeaders() async {
    final token = await _authService.getToken();
    return {
      'Content-Type': 'application/json',
      if (token != null) 'Authorization': 'Bearer $token',
    };
  }

  // Authentication
  Future<Map<String, dynamic>> canvasLogin() async {
    final response = await http.get(
      Uri.parse('$baseUrl/auth/canvas/login'),
      headers: await _getHeaders(),
    );

    if (response.statusCode == 200) {
      return json.decode(response.body);
    } else {
      throw Exception('Failed to initiate Canvas login');
    }
  }

  Future<Map<String, dynamic>> getCurrentUser() async {
    final response = await http.get(
      Uri.parse('$baseUrl/auth/me'),
      headers: await _getHeaders(),
    );

    if (response.statusCode == 200) {
      return json.decode(response.body);
    } else {
      throw Exception('Failed to get current user');
    }
  }

  Future<void> updatePreferences(UserPreferences preferences) async {
    final response = await http.put(
      Uri.parse('$baseUrl/auth/preferences'),
      headers: await _getHeaders(),
      body: json.encode(preferences.toJson()),
    );

    if (response.statusCode != 200) {
      throw Exception('Failed to update preferences');
    }
  }

  Future<void> registerFcmToken(String token, String device) async {
    final response = await http.post(
      Uri.parse('$baseUrl/auth/fcm-token'),
      headers: await _getHeaders(),
      body: json.encode({
        'token': token,
        'device': device,
      }),
    );

    if (response.statusCode != 200) {
      throw Exception('Failed to register FCM token');
    }
  }

  Future<void> disconnectCanvas() async {
    final response = await http.delete(
      Uri.parse('$baseUrl/auth/disconnect'),
      headers: await _getHeaders(),
    );

    if (response.statusCode != 200) {
      throw Exception('Failed to disconnect Canvas');
    }
  }

  // Courses
  Future<List<Course>> syncCourses() async {
    final response = await http.post(
      Uri.parse('$baseUrl/courses/sync'),
      headers: await _getHeaders(),
    );

    if (response.statusCode == 200) {
      final data = json.decode(response.body);
      final List<dynamic> coursesJson = data['courses'];
      return coursesJson.map((json) => Course.fromJson(json)).toList();
    } else {
      throw Exception('Failed to sync courses');
    }
  }

  Future<List<Course>> getCourses() async {
    final response = await http.get(
      Uri.parse('$baseUrl/courses'),
      headers: await _getHeaders(),
    );

    if (response.statusCode == 200) {
      final data = json.decode(response.body);
      final List<dynamic> coursesJson = data['courses'];
      return coursesJson.map((json) => Course.fromJson(json)).toList();
    } else {
      throw Exception('Failed to get courses');
    }
  }

  Future<Course> getCourse(String courseId) async {
    final response = await http.get(
      Uri.parse('$baseUrl/courses/$courseId'),
      headers: await _getHeaders(),
    );

    if (response.statusCode == 200) {
      final data = json.decode(response.body);
      return Course.fromJson(data['course']);
    } else {
      throw Exception('Failed to get course');
    }
  }

  // Summaries
  Future<List<Summary>> generateTodaysRundown() async {
    final response = await http.post(
      Uri.parse('$baseUrl/summaries/generate'),
      headers: await _getHeaders(),
    );

    if (response.statusCode == 200) {
      final data = json.decode(response.body);
      final List<dynamic> summariesJson = data['summaries'];
      return summariesJson.map((json) => Summary.fromJson(json)).toList();
    } else {
      throw Exception('Failed to generate today\'s rundown');
    }
  }

  Future<List<Summary>> getTodaysSummaries() async {
    final response = await http.get(
      Uri.parse('$baseUrl/summaries/today'),
      headers: await _getHeaders(),
    );

    if (response.statusCode == 200) {
      final data = json.decode(response.body);
      final List<dynamic> summariesJson = data['summaries'];
      return summariesJson.map((json) => Summary.fromJson(json)).toList();
    } else {
      throw Exception('Failed to get today\'s summaries');
    }
  }

  Future<List<Summary>> getSummaryHistory({int limit = 30, int skip = 0}) async {
    final response = await http.get(
      Uri.parse('$baseUrl/summaries/history?limit=$limit&skip=$skip'),
      headers: await _getHeaders(),
    );

    if (response.statusCode == 200) {
      final data = json.decode(response.body);
      final List<dynamic> summariesJson = data['summaries'];
      return summariesJson.map((json) => Summary.fromJson(json)).toList();
    } else {
      throw Exception('Failed to get summary history');
    }
  }

  Future<Summary> getCourseSummary(String courseId, {DateTime? date}) async {
    String url = '$baseUrl/summaries/course/$courseId';
    if (date != null) {
      url += '?date=${date.toIso8601String()}';
    }

    final response = await http.get(
      Uri.parse(url),
      headers: await _getHeaders(),
    );

    if (response.statusCode == 200) {
      final data = json.decode(response.body);
      return Summary.fromJson(data['summary']);
    } else {
      throw Exception('Failed to get course summary');
    }
  }

  Future<void> markSummaryViewed(String summaryId) async {
    final response = await http.put(
      Uri.parse('$baseUrl/summaries/$summaryId/viewed'),
      headers: await _getHeaders(),
    );

    if (response.statusCode != 200) {
      throw Exception('Failed to mark summary as viewed');
    }
  }

  Future<Summary> regenerateSummary(String summaryId) async {
    final response = await http.post(
      Uri.parse('$baseUrl/summaries/$summaryId/regenerate'),
      headers: await _getHeaders(),
    );

    if (response.statusCode == 200) {
      final data = json.decode(response.body);
      return Summary.fromJson(data['summary']);
    } else {
      throw Exception('Failed to regenerate summary');
    }
  }
}

