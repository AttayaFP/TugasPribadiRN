import React from 'react';
import { View, Text, Image, StyleSheet, ScrollView } from 'react-native';

interface Photo {
  id: number;
  url: string;
}

export default function AlbumScreen() {
  const photos: Photo[] = [
    { id: 1, url: 'https://loremflickr.com/400/300/nature' },
    { id: 2, url: 'https://loremflickr.com/400/300/city' },
    { id: 3, url: 'https://loremflickr.com/400/300/technology' },
    { id: 4, url: 'https://loremflickr.com/400/300/food' },
    { id: 5, url: 'https://loremflickr.com/400/300/education' },
  ];

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>📸 My Album</Text>
      <View style={styles.grid}>
        {photos.map(photo => (
          <Image
            key={photo.id}
            source={{ uri: photo.url }}
            style={styles.image}
          />
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f7fc' },
  title: {
    textAlign: 'center',
    fontSize: 22,
    fontWeight: 'bold',
    marginVertical: 15,
    color: '#29509e',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  image: {
    width: 160,
    height: 120,
    borderRadius: 10,
    margin: 6,
  },
});
