import React, { useState, useCallback, useContext } from "react";
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { AuthContext } from '../context/AuthContext';

export default function HistoryScreen({ navigation }) {
  const { userData } = useContext(AuthContext);

  const [historyData, setHistoryData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [page, setPage] = useState(0);
  const [isLastPage, setIsLastPage] = useState(false);

 const BASE_URL = "http://192.168.50.62:8080/api/presensi";

  const fetchAttendanceData = async (targetPage = 0) => {
    if (isLoading || (isLastPage && targetPage !== 0)) return;

    setIsLoading(true);

    try {
      const response = await fetch(
        `${BASE_URL}/history/${userData.mhsNim}?page=${targetPage}&size=10`
      );
      const json = await response.json();
      const newItems = json.content;

      if (targetPage === 0) {
        setHistoryData(newItems);
      } else {
        setHistoryData(prev => [...prev, ...newItems]);
      }

      setPage(targetPage);
      setIsLastPage(json.last);
    } catch (error) {
      console.error("Gagal tarik data:", error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchAttendanceData(0);
    }, [])
  );

  const onRefresh = () => {
    setIsRefreshing(true);
    fetchAttendanceData(0);
  };

  const handleLoadMore = () => {
    if (!isLastPage && !isLoading) {
      fetchAttendanceData(page + 1);
    }
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.item}
      onPress={() => navigation.navigate("Detail", { dataPresensi: item })}
    >
      <View style={{ flex: 1 }}>
        <Text style={styles.course}>{item.course}</Text>
        <Text style={styles.date}>{item.date} | {item.jamPresensi}</Text>
      </View>
      <Text style={item.status === "Present" ? styles.present : styles.absent}>
        {item.status}
      </Text>
      <MaterialIcons name="chevron-right" size={24} color="#999" style={{ marginLeft: 10 }} />
    </TouchableOpacity>
  );

  const renderFooter = () => {
    if (!isLoading) return null;
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color="#0056A0" />
        <Text style={styles.loaderText}>Menarik data dari server...</Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={historyData}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.content}
        refreshing={isRefreshing}
        onRefresh={onRefresh}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={
          !isLoading && <Text style={styles.emptyText}>Tidak ada riwayat absensi.</Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  content: { padding: 16 },
  item: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', padding: 16,
    borderRadius: 10, marginBottom: 10, elevation: 2
  },
  course: { fontSize: 15, fontWeight: 'bold' },
  date: { fontSize: 12, color: '#777', marginTop: 4 },
  present: { color: 'green', fontWeight: 'bold' },
  absent: { color: 'red', fontWeight: 'bold' },
  footerLoader: { alignItems: 'center', padding: 10 },
  loaderText: { color: '#0056A0', marginTop: 4 },
  emptyText: { textAlign: 'center', color: '#999', marginTop: 40 },
});