import React, { useRef, useState } from 'react';
import { Modal, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { WebView } from 'react-native-webview';

const MyProfileScreen = () => {
    const webviewRef = useRef<WebView>(null);
    const [showPointsHistory, setShowPointsHistory] = useState(false);
    const [accessToken, setAccessToken] = useState<string | null>(null); // You should pass this from your auth context/state
    
    const user = {
        name: 'John Doe',
        email: 'john.doe@example.com',
        avatar: 'JD',
        points: 999999,
        membershipTier: 'Gold'
    };

    const navigateToPointsHistory = () => {
        setShowPointsHistory(true);
    };

    const closePointsHistory = () => {
        setShowPointsHistory(false);
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Header with Gradient */}
                <View style={styles.header}>
                    {/* Avatar and Name Section */}
                    <View style={styles.profileSection}>
                        <View style={styles.avatar}>
                            <Text style={styles.avatarText}>{user.avatar}</Text>
                        </View>
                        <View style={styles.profileInfo}>
                            <Text style={styles.profileName}>{user.name}</Text>
                            <Text style={styles.profileEmail}>{user.email}</Text>
                            <View style={styles.membershipBadge}>
                                <Text style={styles.membershipText}>{user.membershipTier} Member</Text>
                            </View>
                        </View>
                    </View>
                </View>

                {/* Points Section */}
                <View style={styles.pointsContainer}>
                    <View style={styles.pointsCard}>
                        <View style={styles.pointsHeader}>
                            <Text style={styles.pointsLabel}>Available Points</Text>
                            <Text style={styles.trendIcon}>📈</Text>
                        </View>
                        <TouchableOpacity 
                            style={styles.pointsAmountRow}
                            onPress={navigateToPointsHistory}
                        >
                            <Text style={styles.pointsAmount}>{user.points.toLocaleString()}</Text>
                            <Text style={styles.pointsUnit}>pts</Text>
                        </TouchableOpacity>
                        <View style={styles.pointsDivider} />
                        <View style={styles.pointsEarned}>
                            <Text style={styles.pointsEarnedLabel}>Points earned this month</Text>
                            <Text style={styles.pointsEarnedAmount}>+350 pts</Text>
                        </View>
                    </View>
                </View>

                {/* Quick Stats */}
                <View style={styles.statsContainer}>
                    <View style={styles.statCard}>
                        <Text style={styles.statNumber}>12</Text>
                        <Text style={styles.statLabel}>Orders</Text>
                    </View>
                    <View style={styles.statCard}>
                        <Text style={styles.statNumber}>8</Text>
                        <Text style={styles.statLabel}>Reviews</Text>
                    </View>
                    <View style={styles.statCard}>
                        <Text style={styles.statNumber}>3</Text>
                        <Text style={styles.statLabel}>Wishlist</Text>
                    </View>
                </View>
                
                {/* Logout Button */}
                <TouchableOpacity style={styles.logoutButton}>
                    <Text style={styles.logoutText}>Logout</Text>
                </TouchableOpacity>
            </ScrollView>

            {/* Points History WebView Modal */}
            <Modal
                visible={showPointsHistory}
                animationType="slide"
                onRequestClose={closePointsHistory}
            >
                <SafeAreaView style={styles.modalContainer}>
                    {/* Header Bar */}
                    {/* WebView */}
                    <WebView
                        ref={webviewRef}
                        source={{
                            uri: 'http://localhost:9500/points-history',
                            headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {}
                        }}
                        style={styles.webview}
                        javaScriptEnabled
                        domStorageEnabled
                        sharedCookiesEnabled
                        thirdPartyCookiesEnabled
                        startInLoadingState
                        renderLoading={() => (
                            <View style={styles.loadingContainer}>
                                <Text>Loading...</Text>
                            </View>
                        )}
                    />
                </SafeAreaView>
            </Modal>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f9fafb',
    },
    header: {
        backgroundColor: "#895129",
        padding: 24,
        paddingTop: 16,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 24,
    },
    profileSection: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
        marginTop: 40,
    },
    avatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#d97706',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    avatarText: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#fff',
    },
    profileInfo: {
        marginLeft: 16,
        flex: 1,
    },
    profileName: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 4,
    },
    profileEmail: {
        fontSize: 14,
        color: '#fcd34d',
        marginBottom: 8,
    },
    membershipBadge: {
        backgroundColor: '#b45309',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 12,
        alignSelf: 'flex-start',
    },
    membershipText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#fff',
    },
    pointsContainer: {
        paddingHorizontal: 16,
        marginTop: -24,
    },
    pointsCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
        borderWidth: 1,
        borderColor: '#f3f4f6',
    },
    pointsHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    pointsLabel: {
        fontSize: 14,
        fontWeight: '500',
        color: '#6b7280',
    },
    trendIcon: {
        fontSize: 20,
    },
    pointsAmountRow: {
        flexDirection: 'row',
        alignItems: 'baseline',
    },
    pointsAmount: {
        fontSize: 36,
        fontWeight: 'bold',
        color: '#111827',
        marginRight: 8,
    },
    pointsUnit: {
        fontSize: 18,
        fontWeight: '500',
        color: '#9ca3af',
    },
    pointsDivider: {
        height: 1,
        backgroundColor: '#f3f4f6',
        marginVertical: 16,
    },
    pointsEarned: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    pointsEarnedLabel: {
        fontSize: 14,
        color: '#6b7280',
    },
    pointsEarnedAmount: {
        fontSize: 14,
        fontWeight: '600',
        color: '#10b981',
    },
    statsContainer: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        marginTop: 16,
        gap: 12,
    },
    statCard: {
        flex: 1,
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    statNumber: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#92400e',
        marginBottom: 4,
    },
    statLabel: {
        fontSize: 12,
        color: '#6b7280',
    },
    logoutButton: {
        backgroundColor: '#92400e',
        marginHorizontal: 16,
        marginTop: 24,
        marginBottom: 32,
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    logoutText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#fff',
    },
    modalContainer: {
        flex: 1,
        backgroundColor: '#fff',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        backgroundColor: '#895129',
        borderBottomWidth: 1,
        borderBottomColor: '#e5e7eb',
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff',
    },
    closeButton: {
        padding: 8,
        borderRadius: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
    },
    closeButtonText: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
    },
    webview: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
});

export default MyProfileScreen;