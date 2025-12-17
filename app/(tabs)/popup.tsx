import { useRouter } from 'expo-router';
import React from 'react';
import { Image, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

const ExploreScreen = () => {
    const router = useRouter();
    const items = [
        {
            id: 1,
            title: 'Event 1',
            image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSDbInhq87gcTFqoowmycMQtIEJ-KjNElcgpQ&s',
            url: 'https://dev-app-shop.the-h.co.kr/events/evt_3QCX0U9FE8G2S07LN1TAXQ',
        },
        {
            id: 2,
            title: 'Event 2',
            image: 'https://intihug.com/wp-content/uploads/2014/12/img_banner-thin_mountains.jpg',
            url: 'https://dev-app-shop.the-h.co.kr/events/evt_X7VV6RSQFPNR8BZAA87C0Z',
        },
        {
            id: 3,
            title: 'Event 3',
            image: 'https://img.freepik.com/free-vector/abstract-website-banner-with-modern-shapes_1361-1738.jpg',
            url: 'https://dev-app-shop.the-h.co.kr/events/evt_60QS3XPQLC5J1LKD0AEVIT',
        },
    ];

    const handleImagePress = (url: string) => {
        console.log("log URL : ", url)
        router.push({ pathname: '/(tabs)', params: { redirectUrl: encodeURIComponent(url) } });
    };

    return (
        <SafeAreaView style={styles.container}>
            <View>
                <Text style={styles.title}>Explore</Text>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ paddingHorizontal: 10 }}
                >
                    {items.map(item => (
                        <Pressable
                            key={item.id}
                            style={styles.imageWrapper}
                            onPress={() => handleImagePress(item.url)}
                        >
                            <Image
                                width={200}
                                source={{ uri: item.image }}
                                style={styles.image}
                            />
                            <Text >{item.title}</Text>
                        </Pressable>
                    ))}
                </ScrollView>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        padding: 16,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 16,
    },
    imageWrapper: {
        width: 200,
        height: 200,
        backgroundColor: '#eee',
        borderRadius: 10,
        marginBottom: 16,
        marginRight: 10,
        overflow: 'hidden',
    },

    image: {
        width: '100%',
        height: '100%',
        borderRadius: 10,
    },
});

export default ExploreScreen;
