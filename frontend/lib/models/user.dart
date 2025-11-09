class User {
  final String id;
  final String name;
  final String email;
  final String? avatar;
  final UserPreferences preferences;

  User({
    required this.id,
    required this.name,
    required this.email,
    this.avatar,
    required this.preferences,
  });

  factory User.fromJson(Map<String, dynamic> json) {
    return User(
      id: json['id'] ?? json['_id'],
      name: json['name'],
      email: json['email'],
      avatar: json['avatar'],
      preferences: json['preferences'] != null
          ? UserPreferences.fromJson(json['preferences'])
          : UserPreferences(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'email': email,
      'avatar': avatar,
      'preferences': preferences.toJson(),
    };
  }
}

class UserPreferences {
  final String notificationTime;
  final bool enableNotifications;
  final String timezone;

  UserPreferences({
    this.notificationTime = '08:00',
    this.enableNotifications = true,
    this.timezone = 'America/Los_Angeles',
  });

  factory UserPreferences.fromJson(Map<String, dynamic> json) {
    return UserPreferences(
      notificationTime: json['notificationTime'] ?? '08:00',
      enableNotifications: json['enableNotifications'] ?? true,
      timezone: json['timezone'] ?? 'America/Los_Angeles',
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'notificationTime': notificationTime,
      'enableNotifications': enableNotifications,
      'timezone': timezone,
    };
  }

  UserPreferences copyWith({
    String? notificationTime,
    bool? enableNotifications,
    String? timezone,
  }) {
    return UserPreferences(
      notificationTime: notificationTime ?? this.notificationTime,
      enableNotifications: enableNotifications ?? this.enableNotifications,
      timezone: timezone ?? this.timezone,
    );
  }
}

