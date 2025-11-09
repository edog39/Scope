import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../models/summary.dart';
import '../services/api_service.dart';
import '../widgets/summary_card.dart';

class DashboardScreen extends StatefulWidget {
  const DashboardScreen({Key? key}) : super(key: key);

  @override
  State<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends State<DashboardScreen> {
  final ApiService _apiService = ApiService();
  List<Summary> _summaries = [];
  bool _isLoading = true;
  bool _isRefreshing = false;
  String? _error;
  DateTime _selectedDate = DateTime.now();

  @override
  void initState() {
    super.initState();
    _loadSummaries();
  }

  Future<void> _loadSummaries() async {
    setState(() {
      _isLoading = true;
      _error = null;
    });

    try {
      // Try to get existing summaries first
      final summaries = await _apiService.getTodaysSummaries();
      
      if (summaries.isEmpty) {
        // Generate new summaries if none exist
        final generated = await _apiService.generateTodaysRundown();
        setState(() {
          _summaries = generated;
        });
      } else {
        setState(() {
          _summaries = summaries;
        });
      }
    } catch (e) {
      setState(() {
        _error = 'Failed to load summaries. Pull to refresh.';
      });
    } finally {
      setState(() {
        _isLoading = false;
      });
    }
  }

  Future<void> _refreshSummaries() async {
    setState(() {
      _isRefreshing = true;
    });

    try {
      final summaries = await _apiService.generateTodaysRundown();
      setState(() {
        _summaries = summaries;
        _error = null;
      });
    } catch (e) {
      setState(() {
        _error = 'Failed to refresh summaries';
      });
    } finally {
      setState(() {
        _isRefreshing = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        elevation: 0,
        backgroundColor: Colors.transparent,
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Scope',
              style: TextStyle(
                fontWeight: FontWeight.bold,
                fontSize: 24,
                color: Colors.black,
              ),
            ),
            Text(
              DateFormat('EEEE, MMMM d').format(_selectedDate),
              style: TextStyle(
                fontSize: 14,
                color: Colors.grey[600],
                fontWeight: FontWeight.normal,
              ),
            ),
          ],
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.settings, color: Colors.black),
            onPressed: () => Navigator.pushNamed(context, '/settings'),
          ),
        ],
      ),
      body: _buildBody(),
    );
  }

  Widget _buildBody() {
    if (_isLoading) {
      return const Center(child: CircularProgressIndicator());
    }

    if (_error != null) {
      return Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.error_outline, size: 64, color: Colors.grey[400]),
            const SizedBox(height: 16),
            Text(
              _error!,
              style: TextStyle(color: Colors.grey[600]),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 16),
            ElevatedButton(
              onPressed: _loadSummaries,
              child: const Text('Retry'),
            ),
          ],
        ),
      );
    }

    if (_summaries.isEmpty) {
      return Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.calendar_today, size: 64, color: Colors.grey[400]),
            const SizedBox(height: 16),
            Text(
              'No classes today',
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.w600,
                color: Colors.grey[800],
              ),
            ),
            const SizedBox(height: 8),
            Text(
              'Enjoy your day off!',
              style: TextStyle(color: Colors.grey[600]),
            ),
          ],
        ),
      );
    }

    return RefreshIndicator(
      onRefresh: _refreshSummaries,
      child: ListView.builder(
        padding: const EdgeInsets.all(16),
        itemCount: _summaries.length + 1,
        itemBuilder: (context, index) {
          if (index == 0) {
            return Padding(
              padding: const EdgeInsets.only(bottom: 24),
              child: _buildHeader(),
            );
          }
          
          final summary = _summaries[index - 1];
          return Padding(
            padding: const EdgeInsets.only(bottom: 16),
            child: SummaryCard(
              summary: summary,
              onTap: () => _navigateToDetail(summary),
            ),
          );
        },
      ),
    );
  }

  Widget _buildHeader() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'Today\'s Rundown',
          style: TextStyle(
            fontSize: 28,
            fontWeight: FontWeight.bold,
            color: Colors.grey[900],
          ),
        ),
        const SizedBox(height: 8),
        Text(
          '${_summaries.length} ${_summaries.length == 1 ? 'class' : 'classes'} today',
          style: TextStyle(
            fontSize: 16,
            color: Colors.grey[600],
          ),
        ),
        if (_isRefreshing)
          const Padding(
            padding: EdgeInsets.only(top: 16),
            child: LinearProgressIndicator(),
          ),
      ],
    );
  }

  void _navigateToDetail(Summary summary) async {
    await Navigator.pushNamed(
      context,
      '/summary-detail',
      arguments: summary,
    );
    // Mark as viewed
    try {
      await _apiService.markSummaryViewed(summary.id);
    } catch (e) {
      print('Failed to mark summary as viewed: $e');
    }
  }
}

