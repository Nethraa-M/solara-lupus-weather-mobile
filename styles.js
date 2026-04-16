import { StyleSheet, Platform, StatusBar } from 'react-native';

export default StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#f0f4ff',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  container: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1a2e5a',
    marginBottom: 8,
  },
  locationText: {
    fontSize: 13,
    color: '#555',
    marginBottom: 16,
  },
  button: {
    backgroundColor: '#5b8dd9',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 20,
  },
  buttonPressed: {
    opacity: 0.75,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  loadingText: {
    color: '#5b8dd9',
    fontSize: 14,
  },
  errorText: {
    color: '#c0392b',
    fontSize: 14,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1a2e5a',
    marginTop: 20,
    marginBottom: 10,
  },
  summary: {
    fontSize: 14,
    color: '#333',
    lineHeight: 22,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    marginBottom: 10,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1a2e5a',
    flex: 1,
  },
  chevron: {
    fontSize: 12,
    color: '#888',
    marginLeft: 8,
  },
  cardBody: {
    paddingHorizontal: 14,
    paddingBottom: 14,
    gap: 6,
  },
  cardRow: {
    fontSize: 14,
    color: '#444',
    lineHeight: 20,
  },
  bold: {
    fontWeight: '600',
  },
  tip: {
    fontSize: 14,
    color: '#333',
    lineHeight: 22,
    marginBottom: 4,
  },
});
