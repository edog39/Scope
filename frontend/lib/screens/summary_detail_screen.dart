import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../models/summary.dart';

class SummaryDetailScreen extends StatelessWidget {
  final Summary summary;

  const SummaryDetailScreen({Key? key, required this.summary}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        elevation: 0,
        backgroundColor: Colors.transparent,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back, color: Colors.black),
          onPressed: () => Navigator.pop(context),
        ),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Course name
            Text(
              summary.courseName,
              style: TextStyle(
                fontSize: 14,
                fontWeight: FontWeight.w600,
                color: Colors.grey[600],
                letterSpacing: 0.5,
              ),
            ),
            const SizedBox(height: 8),
            
            // Topic
            Text(
              summary.topic,
              style: const TextStyle(
                fontSize: 32,
                fontWeight: FontWeight.bold,
                height: 1.2,
              ),
            ),
            const SizedBox(height: 24),
            
            // Module info
            if (summary.moduleInfo != null && summary.moduleInfo!.moduleName != null)
              _buildInfoChip(
                Icons.folder_outlined,
                summary.moduleInfo!.moduleName!,
              ),
            
            // Reading range
            if (summary.readingRange != null && summary.readingRange!.displayRange.isNotEmpty)
              Padding(
                padding: const EdgeInsets.only(top: 8),
                child: _buildInfoChip(
                  Icons.book_outlined,
                  summary.readingRange!.displayRange,
                ),
              ),
            
            const SizedBox(height: 32),
            
            // Summary
            _buildSection(
              'Overview',
              summary.summary,
            ),
            
            const SizedBox(height: 32),
            
            // Key takeaways
            if (summary.keyTakeaways.isNotEmpty)
              _buildKeyTakeaways(summary.keyTakeaways),
            
            const SizedBox(height: 32),
            
            // Materials
            if (summary.materials.isNotEmpty)
              _buildMaterials(summary.materials),
            
            const SizedBox(height: 32),
            
            // Confidence indicator
            _buildConfidenceIndicator(summary.confidence),
          ],
        ),
      ),
    );
  }

  Widget _buildInfoChip(IconData icon, String text) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
      decoration: BoxDecoration(
        color: Colors.grey[100],
        borderRadius: BorderRadius.circular(8),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(icon, size: 16, color: Colors.grey[700]),
          const SizedBox(width: 8),
          Flexible(
            child: Text(
              text,
              style: TextStyle(
                fontSize: 14,
                color: Colors.grey[700],
                fontWeight: FontWeight.w500,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildSection(String title, String content) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          title,
          style: const TextStyle(
            fontSize: 20,
            fontWeight: FontWeight.bold,
          ),
        ),
        const SizedBox(height: 12),
        Text(
          content,
          style: TextStyle(
            fontSize: 16,
            color: Colors.grey[800],
            height: 1.6,
          ),
        ),
      ],
    );
  }

  Widget _buildKeyTakeaways(List<String> takeaways) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'Key Takeaways',
          style: TextStyle(
            fontSize: 20,
            fontWeight: FontWeight.bold,
          ),
        ),
        const SizedBox(height: 16),
        ...takeaways.asMap().entries.map((entry) {
          return Padding(
            padding: const EdgeInsets.only(bottom: 12),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Container(
                  width: 24,
                  height: 24,
                  decoration: BoxDecoration(
                    color: Colors.black,
                    borderRadius: BorderRadius.circular(6),
                  ),
                  child: Center(
                    child: Text(
                      '${entry.key + 1}',
                      style: const TextStyle(
                        color: Colors.white,
                        fontWeight: FontWeight.bold,
                        fontSize: 12,
                      ),
                    ),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Text(
                    entry.value,
                    style: TextStyle(
                      fontSize: 16,
                      color: Colors.grey[800],
                      height: 1.5,
                    ),
                  ),
                ),
              ],
            ),
          );
        }).toList(),
      ],
    );
  }

  Widget _buildMaterials(List<Material> materials) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'Materials',
          style: TextStyle(
            fontSize: 20,
            fontWeight: FontWeight.bold,
          ),
        ),
        const SizedBox(height: 16),
        ...materials.map((material) {
          return Padding(
            padding: const EdgeInsets.only(bottom: 8),
            child: InkWell(
              onTap: () => _launchUrl(material.url),
              child: Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  border: Border.all(color: Colors.grey[300]!),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Row(
                  children: [
                    Icon(
                      _getMaterialIcon(material.type),
                      color: Colors.grey[700],
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Text(
                        material.name,
                        style: const TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.w500,
                        ),
                      ),
                    ),
                    if (material.url != null)
                      Icon(
                        Icons.open_in_new,
                        size: 20,
                        color: Colors.grey[600],
                      ),
                  ],
                ),
              ),
            ),
          );
        }).toList(),
      ],
    );
  }

  Widget _buildConfidenceIndicator(double confidence) {
    String label;
    Color color;

    if (confidence >= 0.8) {
      label = 'High confidence';
      color = Colors.green;
    } else if (confidence >= 0.6) {
      label = 'Medium confidence';
      color = Colors.orange;
    } else {
      label = 'Low confidence';
      color = Colors.red;
    }

    return Row(
      children: [
        Container(
          width: 8,
          height: 8,
          decoration: BoxDecoration(
            color: color,
            shape: BoxShape.circle,
          ),
        ),
        const SizedBox(width: 8),
        Text(
          label,
          style: TextStyle(
            fontSize: 14,
            color: Colors.grey[600],
          ),
        ),
      ],
    );
  }

  IconData _getMaterialIcon(String type) {
    switch (type) {
      case 'file':
        return Icons.insert_drive_file;
      case 'module':
        return Icons.folder;
      case 'page':
        return Icons.article;
      case 'assignment':
        return Icons.assignment;
      default:
        return Icons.description;
    }
  }

  Future<void> _launchUrl(String? url) async {
    if (url == null) return;

    final uri = Uri.parse(url);
    if (await canLaunchUrl(uri)) {
      await launchUrl(uri, mode: LaunchMode.externalApplication);
    }
  }
}

