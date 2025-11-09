import 'course.dart';

class Summary {
  final String id;
  final String userId;
  final Course? course;
  final DateTime date;
  final String topic;
  final List<String> keyTakeaways;
  final String summary;
  final List<Material> materials;
  final ModuleInfo? moduleInfo;
  final ReadingRange? readingRange;
  final String generatedBy;
  final double confidence;
  final bool viewed;
  final DateTime? viewedAt;
  final DateTime createdAt;

  Summary({
    required this.id,
    required this.userId,
    this.course,
    required this.date,
    required this.topic,
    required this.keyTakeaways,
    required this.summary,
    required this.materials,
    this.moduleInfo,
    this.readingRange,
    this.generatedBy = 'ai',
    this.confidence = 0.8,
    this.viewed = false,
    this.viewedAt,
    required this.createdAt,
  });

  factory Summary.fromJson(Map<String, dynamic> json) {
    return Summary(
      id: json['_id'] ?? json['id'],
      userId: json['userId'],
      course: json['courseId'] != null ? Course.fromJson(json['courseId']) : null,
      date: DateTime.parse(json['date']),
      topic: json['topic'] ?? 'Class content',
      keyTakeaways: json['keyTakeaways'] != null
          ? List<String>.from(json['keyTakeaways'])
          : [],
      summary: json['summary'] ?? '',
      materials: json['materials'] != null
          ? (json['materials'] as List).map((m) => Material.fromJson(m)).toList()
          : [],
      moduleInfo: json['moduleInfo'] != null
          ? ModuleInfo.fromJson(json['moduleInfo'])
          : null,
      readingRange: json['readingRange'] != null
          ? ReadingRange.fromJson(json['readingRange'])
          : null,
      generatedBy: json['generatedBy'] ?? 'ai',
      confidence: (json['confidence'] ?? 0.8).toDouble(),
      viewed: json['viewed'] ?? false,
      viewedAt:
          json['viewedAt'] != null ? DateTime.parse(json['viewedAt']) : null,
      createdAt: json['createdAt'] != null
          ? DateTime.parse(json['createdAt'])
          : DateTime.now(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'userId': userId,
      'courseId': course?.id,
      'date': date.toIso8601String(),
      'topic': topic,
      'keyTakeaways': keyTakeaways,
      'summary': summary,
      'materials': materials.map((m) => m.toJson()).toList(),
      'moduleInfo': moduleInfo?.toJson(),
      'readingRange': readingRange?.toJson(),
      'generatedBy': generatedBy,
      'confidence': confidence,
      'viewed': viewed,
      'viewedAt': viewedAt?.toIso8601String(),
      'createdAt': createdAt.toIso8601String(),
    };
  }

  String get courseName => course?.displayName ?? 'Unknown Course';
}

class Material {
  final String type;
  final String name;
  final String? url;
  final String? canvasId;

  Material({
    required this.type,
    required this.name,
    this.url,
    this.canvasId,
  });

  factory Material.fromJson(Map<String, dynamic> json) {
    return Material(
      type: json['type'],
      name: json['name'],
      url: json['url'],
      canvasId: json['canvasId'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'type': type,
      'name': name,
      'url': url,
      'canvasId': canvasId,
    };
  }
}

class ModuleInfo {
  final String? moduleName;
  final String? moduleId;
  final int? position;

  ModuleInfo({
    this.moduleName,
    this.moduleId,
    this.position,
  });

  factory ModuleInfo.fromJson(Map<String, dynamic> json) {
    return ModuleInfo(
      moduleName: json['moduleName'],
      moduleId: json['moduleId'],
      position: json['position'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'moduleName': moduleName,
      'moduleId': moduleId,
      'position': position,
    };
  }
}

class ReadingRange {
  final String? start;
  final String? end;
  final String? source;

  ReadingRange({
    this.start,
    this.end,
    this.source,
  });

  factory ReadingRange.fromJson(Map<String, dynamic> json) {
    return ReadingRange(
      start: json['start'],
      end: json['end'],
      source: json['source'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'start': start,
      'end': end,
      'source': source,
    };
  }

  String get displayRange {
    if (source != null) return source!;
    if (start != null && end != null) return '$start - $end';
    if (start != null) return 'From $start';
    return '';
  }
}

