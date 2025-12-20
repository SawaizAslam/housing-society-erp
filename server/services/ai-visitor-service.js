const db = require('../config/database');

// AI-Powered Visitor Management Service
class AIVisitorService {
    constructor() {
        this.anomalyThresholds = {
            visitFrequency: 3, // visits per week
            visitDuration: 480, // 8 hours in minutes
            unusualHours: { start: 22, end: 6 }, // 10 PM to 6 AM
            rapidReturns: 24 // hours between visits
        };
        
        this.visitorPatterns = new Map();
        this.residentPatterns = new Map();
        this.seasonalPatterns = new Map();
        
        // Load existing patterns
        this.initializePatterns();
    }

    // Initialize visitor behavior patterns from historical data
    async initializePatterns() {
        try {
            // Load last 6 months of visitor data
            const sixMonthsAgo = new Date();
            sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
            
            const visitors = await db.query(`
                SELECT vp.*, r.name as resident_name, r.unit, vl.entry_time, vl.exit_time
                FROM visitor_passes vp
                LEFT JOIN residents r ON vp.resident_id = r.id
                LEFT JOIN visitor_logs vl ON vp.id = vl.pass_id
                WHERE vp.created_at > ?
                ORDER BY vp.created_at DESC
            `, [sixMonthsAgo.toISOString()]);
            
            this.analyzeVisitorPatterns(visitors);
            this.analyzeResidentPatterns(visitors);
            this.analyzeSeasonalPatterns(visitors);
            
            console.log('🤖 AI Visitor Service initialized with historical patterns');
        } catch (error) {
            console.error('Error initializing AI patterns:', error);
        }
    }

    // Analyze visitor behavior patterns
    analyzeVisitorPatterns(visitors) {
        const visitorStats = new Map();
        
        visitors.forEach(v => {
            const key = `${v.visitor_name}_${v.visitor_phone}`;
            if (!visitorStats.has(key)) {
                visitorStats.set(key, {
                    name: v.visitor_name,
                    phone: v.visitor_phone,
                    visits: [],
                    purposes: new Set(),
                    totalVisits: 0,
                    avgDuration: 0,
                    preferredTimes: [],
                    riskScore: 0
                });
            }
            
            const stats = visitorStats.get(key);
            stats.totalVisits++;
            stats.purposes.add(v.visit_purpose);
            
            // Track visit times
            if (v.visit_time) {
                stats.preferredTimes.push(this.parseTime(v.visit_time));
            }
            
            // Calculate duration if available
            if (v.entry_time && v.exit_time) {
                const duration = (new Date(v.exit_time) - new Date(v.entry_time)) / (1000 * 60);
                stats.visits.push(duration);
            }
        });
        
        // Calculate averages and risk scores
        visitorStats.forEach((stats, key) => {
            if (stats.visits.length > 0) {
                stats.avgDuration = stats.visits.reduce((a, b) => a + b, 0) / stats.visits.length;
            }
            
            // Calculate risk score based on patterns
            stats.riskScore = this.calculateRiskScore(stats);
        });
        
        this.visitorPatterns = visitorStats;
    }

    // Analyze resident hosting patterns
    analyzeResidentPatterns(visitors) {
        const residentStats = new Map();
        
        visitors.forEach(v => {
            const key = v.resident_id;
            if (!residentStats.has(key)) {
                residentStats.set(key, {
                    residentName: v.resident_name,
                    unit: v.unit,
                    hostingFrequency: 0,
                    visitorTypes: new Set(),
                    peakHours: [],
                    securityIncidents: 0
                });
            }
            
            const stats = residentStats.get(key);
            stats.hostingFrequency++;
            stats.visitorTypes.add(v.visit_purpose);
            
            if (v.visit_time) {
                stats.peakHours.push(this.parseTime(v.visit_time));
            }
        });
        
        this.residentPatterns = residentStats;
    }

    // Analyze seasonal and temporal patterns
    analyzeSeasonalPatterns(visitors) {
        const monthlyStats = new Map();
        const weeklyStats = new Map();
        const hourlyStats = new Map();
        
        visitors.forEach(v => {
            const date = new Date(v.visit_date);
            const monthKey = `${date.getFullYear()}-${date.getMonth()}`;
            const dayOfWeek = date.getDay();
            const hour = v.visit_time ? parseInt(v.visit_time.split(':')[0]) : 0;
            
            // Monthly patterns
            if (!monthlyStats.has(monthKey)) {
                monthlyStats.set(monthKey, 0);
            }
            monthlyStats.set(monthKey, monthlyStats.get(monthKey) + 1);
            
            // Weekly patterns
            if (!weeklyStats.has(dayOfWeek)) {
                weeklyStats.set(dayOfWeek, 0);
            }
            weeklyStats.set(dayOfWeek, weeklyStats.get(dayOfWeek) + 1);
            
            // Hourly patterns
            if (!hourlyStats.has(hour)) {
                hourlyStats.set(hour, 0);
            }
            hourlyStats.set(hour, hourlyStats.get(hour) + 1);
        });
        
        this.seasonalPatterns.set('monthly', monthlyStats);
        this.seasonalPatterns.set('weekly', weeklyStats);
        this.seasonalPatterns.set('hourly', hourlyStats);
    }

    // Calculate visitor risk score
    calculateRiskScore(stats) {
        let score = 0;
        
        // High frequency visits (potential security concern)
        if (stats.totalVisits > this.anomalyThresholds.visitFrequency * 4) {
            score += 20;
        }
        
        // Unusual visit durations
        if (stats.avgDuration > this.anomalyThresholds.visitDuration) {
            score += 15;
        }
        
        // Multiple purposes (could indicate suspicious activity)
        if (stats.purposes.size > 3) {
            score += 10;
        }
        
        // Late night or early morning visits
        const hasUnusualHours = stats.preferredTimes.some(time => 
            time < this.anomalyThresholds.unusualHours.start && 
            time > this.anomalyThresholds.unusualHours.end
        );
        if (hasUnusualHours) {
            score += 25;
        }
        
        return Math.min(score, 100); // Cap at 100
    }

    // Parse time string to hours
    parseTime(timeStr) {
        if (!timeStr) return 0;
        const [hours] = timeStr.split(':').map(Number);
        return hours;
    }

    // Predict visitor volume for a given date
    async predictVisitorVolume(targetDate) {
        try {
            const date = new Date(targetDate);
            const dayOfWeek = date.getDay();
            const month = date.getMonth();
            const year = date.getFullYear();
            
            // Get historical data for similar patterns
            const historicalData = await db.query(`
                SELECT vp.visit_date, COUNT(*) as visitor_count
                FROM visitor_passes vp
                WHERE vp.status IN ('approved', 'checked_in', 'checked_out')
                GROUP BY vp.visit_date
                ORDER BY vp.visit_date DESC
                LIMIT 90
            `);
            
            // Calculate baseline using similar days
            const similarDays = historicalData.filter(h => {
                const hDate = new Date(h.visit_date);
                return hDate.getDay() === dayOfWeek && 
                       Math.abs(hDate.getMonth() - month) <= 1;
            });
            
            const avgVisitorCount = similarDays.length > 0 
                ? similarDays.reduce((sum, d) => sum + d.visitor_count, 0) / similarDays.length
                : 5; // Default fallback
            
            // Apply seasonal adjustments
            const seasonalFactor = this.getSeasonalFactor(month);
            const predictedCount = Math.round(avgVisitorCount * seasonalFactor);
            
            // Calculate confidence interval
            const variance = this.calculateVariance(similarDays.map(d => d.visitor_count));
            const confidence = {
                low: Math.max(0, predictedCount - Math.sqrt(variance)),
                high: predictedCount + Math.sqrt(variance),
                confidence: this.calculateConfidence(similarDays.length)
            };
            
            return {
                predictedCount,
                confidence,
                factors: {
                    seasonalFactor,
                    dayOfWeek,
                    month,
                    historicalSamples: similarDays.length
                }
            };
        } catch (error) {
            console.error('Error predicting visitor volume:', error);
            return {
                predictedCount: 5,
                confidence: { low: 0, high: 10, confidence: 'low' },
                factors: { error: error.message }
            };
        }
    }

    // Get seasonal adjustment factor
    getSeasonalFactor(month) {
        const seasonalFactors = {
            0: 0.8,  // January - Low
            1: 0.9,  // February
            2: 1.1,  // March - Spring
            3: 1.2,  // April - High
            4: 1.1,  // May
            5: 0.9,  // June
            6: 0.8,  // July - Summer vacation
            7: 0.7,  // August - Peak vacation
            8: 1.0,  // September - Back to school
            9: 1.1,  // October - Fall visits
            10: 1.2, // November - High (holidays)
            11: 1.3  // December - Peak holiday season
        };
        
        return seasonalFactors[month] || 1.0;
    }

    // Calculate variance for confidence intervals
    calculateVariance(values) {
        if (values.length < 2) return 0;
        
        const mean = values.reduce((a, b) => a + b, 0) / values.length;
        const squaredDiffs = values.map(value => Math.pow(value - mean, 2));
        return squaredDiffs.reduce((a, b) => a + b, 0) / (values.length - 1);
    }

    // Calculate confidence level based on sample size
    calculateConfidence(sampleSize) {
        if (sampleSize >= 20) return 'high';
        if (sampleSize >= 10) return 'medium';
        if (sampleSize >= 5) return 'low';
        return 'very_low';
    }

    // Detect anomalies in visitor data
    async detectAnomalies(visitorData) {
        const anomalies = [];
        
        for (const visitor of visitorData) {
            const anomaly = this.checkVisitorAnomalies(visitor);
            if (anomaly) {
                anomalies.push(anomaly);
            }
        }
        
        return anomalies;
    }

    // Check individual visitor for anomalies
    checkVisitorAnomalies(visitor) {
        const anomalies = [];
        const key = `${visitor.visitor_name}_${visitor.visitor_phone}`;
        const stats = this.visitorPatterns.get(key);
        
        if (!stats) return null;
        
        // Check for high frequency visits
        const daysSinceLastVisit = this.getDaysSinceLastVisit(visitor);
        if (daysSinceLastVisit < this.anomalyThresholds.rapidReturns) {
            anomalies.push({
                type: 'high_frequency',
                severity: 'medium',
                message: `Visitor returned after only ${daysSinceLastVisit} days`,
                visitor: visitor.visitor_name,
                recommendation: 'Verify visitor identity and purpose'
            });
        }
        
        // Check for unusual visit timing
        const visitHour = this.parseTime(visitor.visit_time);
        if (visitHour < this.anomalyThresholds.unusualHours.start && 
            visitHour > this.anomalyThresholds.unusualHours.end) {
            anomalies.push({
                type: 'unusual_timing',
                severity: 'high',
                message: `Unusual visit time: ${visitor.visit_time}`,
                visitor: visitor.visitor_name,
                recommendation: 'Enhanced screening recommended'
            });
        }
        
        // Check for high risk score
        if (stats.riskScore > 70) {
            anomalies.push({
                type: 'high_risk_score',
                severity: 'high',
                message: `High risk score: ${stats.riskScore}/100`,
                visitor: visitor.visitor_name,
                recommendation: 'Manual review required'
            });
        }
        
        return anomalies.length > 0 ? {
            visitorId: visitor.id,
            visitorName: visitor.visitor_name,
            anomalies
        } : null;
    }

    // Get days since last visit
    getDaysSinceLastVisit(visitor) {
        // This would require tracking last visit date
        // For now, return a default value
        return 7;
    }

    // Analyze visitor behavior patterns for specific visitor or all visitors
    // This method helps understand HOW each visitor behaves over time
    async analyzeVisitorBehavior(visitors) {
        try {
            // Group visitors by identity (name + phone combination)
            // This is like creating a profile for each unique visitor
            const visitorGroups = new Map();
            
            visitors.forEach(v => {
                const key = `${v.visitor_name}_${v.visitor_phone}`;
                if (!visitorGroups.has(key)) {
                    visitorGroups.set(key, {
                        identity: {
                            name: v.visitor_name,
                            phone: v.visitor_phone,
                            totalVisits: 0,
                            visits: [],
                            riskScore: 0,
                            pattern: 'unknown'
                        }
                    });
                }
                
                const group = visitorGroups.get(key);
                group.identity.totalVisits++;
                group.identity.visits.push({
                    id: v.id,
                    date: v.visit_date,
                    time: v.visit_time,
                    purpose: v.visit_purpose,
                    status: v.status,
                    resident: v.resident_name,
                    unit: v.unit,
                    duration: this.calculateVisitDuration(v.entry_time, v.exit_time)
                });
            });
            
            // Analyze each visitor group to understand their behavior
            const analysis = {
                individualProfiles: {},
                commonPatterns: {},
                riskAssessment: {},
                recommendations: []
            };
            
            visitorGroups.forEach((group, key) => {
                const profile = group.identity;
                
                // Calculate risk score based on visit patterns
                profile.riskScore = this.calculateBehaviorRiskScore(profile);
                
                // Identify visit patterns
                profile.pattern = this.identifyVisitPattern(profile.visits);
                
                // Store individual analysis
                analysis.individualProfiles[key] = {
                    name: profile.name,
                    phone: profile.phone,
                    totalVisits: profile.totalVisits,
                    riskScore: profile.riskScore,
                    pattern: profile.pattern,
                    averageVisitDuration: this.calculateAverageDuration(profile.visits),
                    mostCommonPurpose: this.findMostCommonPurpose(profile.visits),
                    recentActivity: profile.visits.slice(0, 5) // Last 5 visits
                };
            });
            
            // Generate common patterns across all visitors
            analysis.commonPatterns = this.identifyCommonPatterns(Array.from(visitorGroups.values()));
            
            // Generate risk assessment summary
            analysis.riskAssessment = this.generateBehaviorRiskAssessment(analysis.individualProfiles);
            
            // Generate recommendations based on analysis
            analysis.recommendations = this.generateBehaviorBasedRecommendations(analysis);
            
            return analysis;
        } catch (error) {
            console.error('Error analyzing visitor behavior:', error);
            return { error: error.message };
        }
    }

    // Calculate visit duration in minutes
    // This helps us understand how long visitors typically stay
    calculateVisitDuration(entryTime, exitTime) {
        if (!entryTime || !exitTime) return 0;
        const entry = new Date(entryTime);
        const exit = new Date(exitTime);
        return (exit - entry) / (1000 * 60); // Convert to minutes
    }

    // Calculate risk score based on visitor behavior patterns
    // This helps identify visitors who might need extra attention
    calculateBehaviorRiskScore(profile) {
        let score = 0;
        
        // High frequency visits increase risk
        if (profile.totalVisits > 10) score += 20;
        else if (profile.totalVisits > 5) score += 10;
        
        // Unusual visit durations
        const durations = profile.visits.map(v => v.duration).filter(d => d > 0);
        if (durations.length > 0) {
            const avgDuration = durations.reduce((a, b) => a + b, 0) / durations.length;
            if (avgDuration > 480) score += 15; // Visits longer than 8 hours
        }
        
        // Irregular patterns
        if (profile.pattern === 'irregular') score += 25;
        
        // After-hours visits
        const afterHoursVisits = profile.visits.filter(v => {
            const hour = parseInt(v.time?.split(':')[0] || 12);
            return hour < 7 || hour > 22;
        });
        
        if (afterHoursVisits.length > profile.totalVisits * 0.3) {
            score += 20;
        }
        
        return Math.min(100, score);
    }

    // Identify visit pattern for a visitor
    // This helps us understand if visitors are regular, business-like, or social
    identifyVisitPattern(visits) {
        if (visits.length < 2) return 'new';
        
        // Check for regular weekly visits
        const visitDates = visits.map(v => new Date(v.date)).sort((a, b) => a - b);
        let regularIntervals = 0;
        
        for (let i = 1; i < visitDates.length; i++) {
            const daysDiff = (visitDates[i] - visitDates[i-1]) / (1000 * 60 * 60 * 24);
            if (daysDiff >= 6 && daysDiff <= 8) { // Roughly weekly
                regularIntervals++;
            }
        }
        
        if (regularIntervals >= visits.length * 0.5) {
            return 'regular';
        }
        
        // Check for business-like patterns
        const businessPurposes = visits.filter(v => 
            v.purpose.toLowerCase().includes('business') || 
            v.purpose.toLowerCase().includes('meeting')
        );
        
        if (businessPurposes.length >= visits.length * 0.6) {
            return 'business';
        }
        
        // Check for family/social patterns
        const familyPurposes = visits.filter(v => 
            v.purpose.toLowerCase().includes('family') || 
            v.purpose.toLowerCase().includes('friend') ||
            v.purpose.toLowerCase().includes('relative')
        );
        
        if (familyPurposes.length >= visits.length * 0.6) {
            return 'social';
        }
        
        return 'irregular';
    }

    // Calculate average visit duration
    // This helps understand typical visit lengths
    calculateAverageDuration(visits) {
        const durations = visits.map(v => v.duration).filter(d => d > 0);
        if (durations.length === 0) return 0;
        return Math.round(durations.reduce((a, b) => a + b, 0) / durations.length);
    }

    // Find most common visit purpose
    // This helps understand why people typically visit
    findMostCommonPurpose(visits) {
        const purposes = {};
        visits.forEach(v => {
            purposes[v.purpose] = (purposes[v.purpose] || 0) + 1;
        });
        
        return Object.entries(purposes)
            .sort(([,a], [,b]) => b - a)[0]?.[0] || 'Unknown';
    }

    // Identify common patterns across all visitors
    // This helps understand overall visitor behavior trends
    identifyCommonPatterns(visitorGroups) {
        const patterns = {
            mostCommonVisitorType: '',
            peakVisitHours: [],
            popularPurposes: [],
            averageVisitFrequency: 0,
            riskDistribution: { low: 0, medium: 0, high: 0 }
        };
        
        let totalVisits = 0;
        let totalRiskScore = 0;
        const hourCounts = new Array(24).fill(0);
        const purposeCounts = {};
        
        visitorGroups.forEach(group => {
            const profile = group.identity;
            totalVisits += profile.totalVisits;
            totalRiskScore += profile.riskScore;
            
            // Count visit hours
            profile.visits.forEach(visit => {
                if (visit.time) {
                    const hour = parseInt(visit.time.split(':')[0]);
                    hourCounts[hour]++;
                }
                
                // Count purposes
                purposeCounts[visit.purpose] = (purposeCounts[visit.purpose] || 0) + 1;
            });
            
            // Categorize risk levels
            if (profile.riskScore < 30) patterns.riskDistribution.low++;
            else if (profile.riskScore < 70) patterns.riskDistribution.medium++;
            else patterns.riskDistribution.high++;
        });
        
        // Find peak hours
        patterns.peakVisitHours = hourCounts
            .map((count, hour) => ({ hour, count }))
            .filter(h => h.count > 0)
            .sort((a, b) => b.count - a.count)
            .slice(0, 3)
            .map(h => `${h.hour}:00`);
        
        // Find popular purposes
        patterns.popularPurposes = Object.entries(purposeCounts)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 5)
            .map(([purpose, count]) => ({ purpose, count }));
        
        // Calculate average visit frequency
        patterns.averageVisitFrequency = visitorGroups.length > 0 ? 
            Math.round(totalVisits / visitorGroups.length * 10) / 10 : 0;
        
        // Determine most common visitor type
        const regularVisitors = visitorGroups.filter(g => g.identity.pattern === 'regular').length;
        const businessVisitors = visitorGroups.filter(g => g.identity.pattern === 'business').length;
        const socialVisitors = visitorGroups.filter(g => g.identity.pattern === 'social').length;
        
        if (businessVisitors >= regularVisitors && businessVisitors >= socialVisitors) {
            patterns.mostCommonVisitorType = 'business';
        } else if (socialVisitors >= regularVisitors) {
            patterns.mostCommonVisitorType = 'social';
        } else {
            patterns.mostCommonVisitorType = 'regular';
        }
        
        return patterns;
    }

    // Generate behavior-based risk assessment
    // This helps security teams understand overall risk levels
    generateBehaviorRiskAssessment(individualProfiles) {
        const profiles = Object.values(individualProfiles);
        
        const assessment = {
            totalAnalyzed: profiles.length,
            riskBreakdown: { low: 0, medium: 0, high: 0 },
            highRiskVisitors: [],
            recommendations: []
        };
        
        profiles.forEach(profile => {
            if (profile.riskScore < 30) {
                assessment.riskBreakdown.low++;
            } else if (profile.riskScore < 70) {
                assessment.riskBreakdown.medium++;
            } else {
                assessment.riskBreakdown.high++;
                assessment.highRiskVisitors.push({
                    name: profile.name,
                    phone: profile.phone,
                    riskScore: profile.riskScore,
                    pattern: profile.pattern,
                    totalVisits: profile.totalVisits
                });
            }
        });
        
        // Generate risk-based recommendations
        if (assessment.highRiskVisitors.length > 0) {
            assessment.recommendations.push({
                type: 'security',
                priority: 'high',
                message: `${assessment.highRiskVisitors.length} visitors show high-risk behavior patterns`,
                action: 'Review and monitor high-risk visitor activities'
            });
        }
        
        if (assessment.riskBreakdown.medium > assessment.riskBreakdown.low) {
            assessment.recommendations.push({
                type: 'monitoring',
                priority: 'medium',
                message: 'Medium-risk visitors require enhanced monitoring',
                action: 'Implement additional screening for medium-risk visitors'
            });
        }
        
        return assessment;
    }

    // Generate recommendations based on behavior analysis
    // This provides actionable insights for improving visitor management
    generateBehaviorBasedRecommendations(analysis) {
        const recommendations = [];
        
        // Recommendations based on common patterns
        if (analysis.commonPatterns.mostCommonVisitorType === 'business') {
            recommendations.push({
                category: 'operational',
                title: 'Optimize Business Visitor Processing',
                description: 'Majority of visitors are business-related',
                action: 'Create fast-track process for verified business visitors',
                priority: 'medium'
            });
        }
        
        // Recommendations based on risk assessment
        if (analysis.riskAssessment.highRiskVisitors.length > 0) {
            recommendations.push({
                category: 'security',
                title: 'Enhanced Screening for High-Risk Visitors',
                description: `${analysis.riskAssessment.highRiskVisitors.length} visitors require enhanced screening`,
                action: 'Implement additional verification for high-risk visitors',
                priority: 'high'
            });
        }
        
        // Recommendations based on visit patterns
        if (analysis.commonPatterns.peakVisitHours.length > 0) {
            recommendations.push({
                category: 'staffing',
                title: 'Optimize Staffing During Peak Hours',
                description: `Peak visitor times: ${analysis.commonPatterns.peakVisitHours.join(', ')}`,
                action: 'Schedule additional staff during peak visitor hours',
                priority: 'medium'
            });
        }
        
        return recommendations;
    }

    // Generate AI-powered visitor insights
    async generateInsights(timeRange = '30days') {
        try {
            const daysBack = timeRange === '7days' ? 7 : timeRange === '30days' ? 30 : 90;
            const startDate = new Date();
            startDate.setDate(startDate.getDate() - daysBack);
            
            const visitors = await db.query(`
                SELECT vp.*, r.name as resident_name, r.unit
                FROM visitor_passes vp
                LEFT JOIN residents r ON vp.resident_id = r.id
                WHERE vp.created_at > ?
                ORDER BY vp.created_at DESC
            `, [startDate.toISOString()]);
            
            const insights = {
                overview: this.generateOverview(visitors),
                trends: this.generateTrends(visitors),
                recommendations: this.generateRecommendations(visitors),
                predictions: await this.generatePredictions(),
                anomalies: await this.detectAnomalies(visitors)
            };
            
            return insights;
        } catch (error) {
            console.error('Error generating insights:', error);
            return { error: error.message };
        }
    }

    // Generate overview statistics
    generateOverview(visitors) {
        const total = visitors.length;
        const approved = visitors.filter(v => v.status === 'approved').length;
        const pending = visitors.filter(v => v.status === 'pending').length;
        const checkedIn = visitors.filter(v => v.status === 'checked_in').length;
        
        // Most common visitor purposes
        const purposeCounts = {};
        visitors.forEach(v => {
            purposeCounts[v.visit_purpose] = (purposeCounts[v.visit_purpose] || 0) + 1;
        });
        const topPurposes = Object.entries(purposeCounts)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 3)
            .map(([purpose, count]) => ({ purpose, count }));
        
        // Peak hours
        const hourlyCounts = {};
        visitors.forEach(v => {
            if (v.visit_time) {
                const hour = this.parseTime(v.visit_time);
                hourlyCounts[hour] = (hourlyCounts[hour] || 0) + 1;
            }
        });
        const peakHour = Object.entries(hourlyCounts)
            .sort(([,a], [,b]) => b - a)[0];
        
        return {
            totalVisitors: total,
            approvalRate: total > 0 ? Math.round((approved / total) * 100) : 0,
            pendingRequests: pending,
            currentlyInside: checkedIn,
            topVisitorPurposes: topPurposes,
            peakHour: peakHour ? { hour: peakHour[0], visits: peakHour[1] } : null,
            mostActiveResidents: this.getMostActiveResidents(visitors)
        };
    }

    // Generate trend analysis
    generateTrends(visitors) {
        // Group visitors by date for trend analysis
        const dailyCounts = {};
        visitors.forEach(v => {
            const date = v.visit_date;
            dailyCounts[date] = (dailyCounts[date] || 0) + 1;
        });
        
        const trend = Object.entries(dailyCounts)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([date, count]) => ({ date, count }));
        
        return {
            dailyTrend: trend,
            growthRate: this.calculateGrowthRate(trend),
            seasonalityDetected: this.detectSeasonality(trend)
        };
    }

    // Calculate growth rate
    calculateGrowthRate(trend) {
        if (trend.length < 2) return 0;
        
        const firstWeek = trend.slice(0, 7).reduce((sum, d) => sum + d.count, 0);
        const lastWeek = trend.slice(-7).reduce((sum, d) => sum + d.count, 0);
        
        if (firstWeek === 0) return lastWeek > 0 ? 100 : 0;
        return Math.round(((lastWeek - firstWeek) / firstWeek) * 100);
    }

    // Detect seasonality patterns
    detectSeasonality(trend) {
        // Simple seasonality detection based on weekly patterns
        const weeklyAverages = [0, 0, 0, 0, 0, 0, 0];
        const weeklyCounts = [0, 0, 0, 0, 0, 0, 0];
        
        trend.forEach(d => {
            const dayOfWeek = new Date(d.date).getDay();
            weeklyAverages[dayOfWeek] += d.count;
            weeklyCounts[dayOfWeek]++;
        });
        
        for (let i = 0; i < 7; i++) {
            weeklyAverages[i] = weeklyCounts[i] > 0 ? weeklyAverages[i] / weeklyCounts[i] : 0;
        }
        
        const maxDay = weeklyAverages.indexOf(Math.max(...weeklyAverages));
        const minDay = weeklyAverages.indexOf(Math.min(...weeklyAverages));
        
        return {
            pattern: weeklyAverages,
            peakDay: maxDay,
            quietestDay: minDay,
            weekendEffect: (weeklyAverages[0] + weeklyAverages[6]) / 2 > weeklyAverages.slice(1, 6).reduce((a, b) => a + b, 0) / 5
        };
    }

    // Get most active residents
    getMostActiveResidents(visitors) {
        const residentCounts = {};
        visitors.forEach(v => {
            const key = `${v.resident_name} (${v.unit})`;
            residentCounts[key] = (residentCounts[key] || 0) + 1;
        });
        
        return Object.entries(residentCounts)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 5)
            .map(([resident, count]) => ({ resident, count }));
    }

    // Generate AI recommendations
    generateRecommendations(visitors) {
        const recommendations = [];
        
        // Security recommendations
        const highRiskVisitors = visitors.filter(v => {
            const stats = this.visitorPatterns.get(`${v.visitor_name}_${v.visitor_phone}`);
            return stats && stats.riskScore > 70;
        });
        
        if (highRiskVisitors.length > 0) {
            recommendations.push({
                type: 'security',
                priority: 'high',
                title: 'Enhanced Security for High-Risk Visitors',
                description: `${highRiskVisitors.length} visitors have high risk scores and require manual review`,
                action: 'Review visitor profiles and implement additional screening'
            });
        }
        
        // Operational recommendations
        const peakHour = this.getPeakHour(visitors);
        if (peakHour) {
            recommendations.push({
                type: 'operational',
                priority: 'medium',
                title: 'Optimize Security Staffing',
                description: `Peak visitor hour is ${peakHour.hour}:00 with ${peakHour.count} average visitors`,
                action: 'Consider additional security staff during peak hours'
            });
        }
        
        // System recommendations
        recommendations.push({
            type: 'system',
            priority: 'low',
            title: 'Visitor Pattern Analysis',
            description: 'Implement automated visitor screening based on historical patterns',
            action: 'Set up AI-powered visitor approval workflows'
        });
        
        return recommendations;
    }

    // Get peak hour from visitor data
    getPeakHour(visitors) {
        const hourlyCounts = {};
        visitors.forEach(v => {
            if (v.visit_time) {
                const hour = this.parseTime(v.visit_time);
                hourlyCounts[hour] = (hourlyCounts[hour] || 0) + 1;
            }
        });
        
        const peakHour = Object.entries(hourlyCounts)
            .sort(([,a], [,b]) => b - a)[0];
        
        return peakHour ? { hour: peakHour[0], count: peakHour[1] } : null;
    }

    // Generate predictions
    async generatePredictions() {
        const today = new Date();
        const predictions = {};
        
        // Predict next 7 days visitor volume
        for (let i = 0; i < 7; i++) {
            const date = new Date(today);
            date.setDate(date.getDate() + i);
            predictions[date.toISOString().split('T')[0]] = await this.predictVisitorVolume(date);
        }
        
        return {
            nextWeekVisitorVolume: predictions,
            monthlyTrend: await this.predictMonthlyTrend(),
            riskForecast: await this.predictRiskLevels()
        };
    }

    // Predict monthly visitor trend
    async predictMonthlyTrend() {
        const currentMonth = new Date().getMonth();
        const nextMonth = (currentMonth + 1) % 12;
        
        const seasonalFactor = this.getSeasonalFactor(nextMonth);
        const currentAvg = 10; // This would be calculated from actual data
        
        return {
            predictedAverage: Math.round(currentAvg * seasonalFactor),
            confidence: seasonalFactor > 1.1 ? 'high' : seasonalFactor < 0.9 ? 'medium' : 'low',
            seasonalImpact: seasonalFactor
        };
    }

    // Predict risk levels for upcoming period
    async predictRiskLevels() {
        // This would use machine learning models in production
        // For now, return a basic prediction
        
        return {
            highRiskDays: 2,
            mediumRiskDays: 3,
            lowRiskDays: 2,
            recommendations: [
                'Increase security presence on weekends',
                'Implement additional screening for late evening visits',
                'Monitor frequent visitors for pattern changes'
            ]
        };
    }

    // Smart visitor approval recommendation
    async recommendApproval(visitorData) {
        try {
            const visitorKey = `${visitorData.visitorName}_${visitorData.visitorPhone}`;
            const stats = this.visitorPatterns.get(visitorKey);
            
            let recommendation = {
                action: 'manual_review',
                confidence: 0,
                reasons: [],
                suggestedDuration: visitorData.expectedDuration || 240
            };
            
            if (!stats) {
                // New visitor - default to manual review
                recommendation.confidence = 30;
                recommendation.reasons.push('New visitor - requires verification');
            } else {
                // Analyze existing visitor patterns
                recommendation.confidence = 80;
                
                if (stats.riskScore < 30) {
                    recommendation.action = 'auto_approve';
                    recommendation.reasons.push('Low risk score based on historical data');
                } else if (stats.riskScore < 60) {
                    recommendation.action = 'quick_review';
                    recommendation.reasons.push('Medium risk score - quick verification recommended');
                } else {
                    recommendation.action = 'manual_review';
                    recommendation.reasons.push('High risk score - detailed review required');
                }
                
                // Adjust duration based on historical patterns
                if (stats.avgDuration > 0) {
                    recommendation.suggestedDuration = Math.round(stats.avgDuration * 1.1); // 10% buffer
                }
            }
            
            return recommendation;
        } catch (error) {
            console.error('Error generating approval recommendation:', error);
            return {
                action: 'manual_review',
                confidence: 0,
                reasons: ['Error in analysis - manual review required'],
                suggestedDuration: visitorData.expectedDuration || 240
            };
        }
    }

    // Extract insights from visitor purpose text using NLP
    analyzeVisitorPurpose(purpose) {
        const purposeLower = purpose.toLowerCase();
        
        // Define categories and keywords
        const categories = {
            family: ['family', 'relative', 'parent', 'child', 'sibling', 'cousin', 'grandparent'],
            business: ['meeting', 'business', 'client', 'office', 'work', 'professional'],
            service: ['repair', 'maintenance', 'delivery', 'installation', 'service', 'technician'],
            social: ['friend', 'visit', 'party', 'celebration', 'gathering', 'social'],
            emergency: ['emergency', 'urgent', 'hospital', 'medical', 'doctor', 'police']
        };
        
        let detectedCategories = [];
        let sentiment = 'neutral';
        let urgency = 'normal';
        let securityRisk = 'low';
        
        // Analyze purpose text
        Object.entries(categories).forEach(([category, keywords]) => {
            if (keywords.some(keyword => purposeLower.includes(keyword))) {
                detectedCategories.push(category);
            }
        });
        
        // Detect urgency indicators
        if (categories.emergency.some(keyword => purposeLower.includes(keyword))) {
            urgency = 'high';
            securityRisk = 'medium';
        }
        
        // Detect negative sentiment
        const negativeWords = ['complaint', 'problem', 'issue', 'angry', 'upset'];
        if (negativeWords.some(word => purposeLower.includes(word))) {
            sentiment = 'negative';
            securityRisk = 'medium';
        }
        
        return {
            categories: detectedCategories,
            sentiment,
            urgency,
            securityRisk,
            keywords: this.extractKeywords(purposeLower),
            recommendation: this.getPurposeBasedRecommendation(detectedCategories, urgency)
        };
    }

    // Extract keywords from purpose text
    extractKeywords(text) {
        const commonWords = ['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by'];
        return text.split(/\s+/)
            .filter(word => word.length > 2 && !commonWords.includes(word))
            .slice(0, 5);
    }

    // Get recommendation based on purpose analysis
    getPurposeBasedRecommendation(categories, urgency) {
        if (urgency === 'high') {
            return {
                action: 'expedite_approval',
                reason: 'Emergency purpose detected',
                maxDelay: 15 // minutes
            };
        }
        
        if (categories.includes('service')) {
            return {
                action: 'standard_approval',
                reason: 'Service visit - verify credentials',
                maxDelay: 30
            };
        }
        
        if (categories.includes('family')) {
            return {
                action: 'auto_approve',
                reason: 'Family visit - low risk',
                maxDelay: 60
            };
        }
        
        return {
            action: 'manual_review',
            reason: 'General visit - requires verification',
            maxDelay: 45
        };
    }
}

module.exports = AIVisitorService;
