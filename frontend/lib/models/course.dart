class Course {
  final String id;
  final String canvasCourseId;
  final String name;
  final String? courseCode;
  final String? syllabusBody;
  final DateTime? startDate;
  final DateTime? endDate;
  final bool isActive;
  final DateTime lastSynced;

  Course({
    required this.id,
    required this.canvasCourseId,
    required this.name,
    this.courseCode,
    this.syllabusBody,
    this.startDate,
    this.endDate,
    this.isActive = true,
    required this.lastSynced,
  });

  factory Course.fromJson(Map<String, dynamic> json) {
    return Course(
      id: json['_id'] ?? json['id'],
      canvasCourseId: json['canvasCourseId'],
      name: json['name'],
      courseCode: json['courseCode'],
      syllabusBody: json['syllabusBody'],
      startDate: json['startDate'] != null ? DateTime.parse(json['startDate']) : null,
      endDate: json['endDate'] != null ? DateTime.parse(json['endDate']) : null,
      isActive: json['isActive'] ?? true,
      lastSynced: json['lastSynced'] != null
          ? DateTime.parse(json['lastSynced'])
          : DateTime.now(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'canvasCourseId': canvasCourseId,
      'name': name,
      'courseCode': courseCode,
      'syllabusBody': syllabusBody,
      'startDate': startDate?.toIso8601String(),
      'endDate': endDate?.toIso8601String(),
      'isActive': isActive,
      'lastSynced': lastSynced.toIso8601String(),
    };
  }

  String get displayName => courseCode ?? name;
}

