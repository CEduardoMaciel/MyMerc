import { StyleSheet } from 'react-native';

export const localStyles = StyleSheet.create({
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { padding: 20, borderRadius: 20, width: '85%', alignItems: 'center' },
  statsContainer: { width: '100%', borderRadius: 12, padding: 15, marginBottom: 20, borderWidth: 1 },
  statRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: 'rgba(0,0,0,0.05)' },
  statLabel: { fontSize: 16, fontWeight: '600' },
  statValue: { fontSize: 16, fontWeight: '900' },
  iconButton: { padding: 4, borderRadius: 6 },
  listItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1 },
  actionButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 14, borderRadius: 12, gap: 10 },
  actionButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
});