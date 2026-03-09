import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  FlatList,
  TextInput,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FRANCOPHONE_COUNTRIES, REGIONS } from '../constants/countries';
import Colors from '../constants/colors';
import Theme from '../constants/theme';

const CountryPicker = ({
  visible,
  onClose,
  onSelect,
  selectedCountries = [],
  multiSelect = false,
  title = 'Choisir un pays',
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('Tous');

  const filteredCountries = useMemo(() => {
    let countries = FRANCOPHONE_COUNTRIES;

    if (selectedRegion !== 'Tous') {
      countries = countries.filter((c) => c.region === selectedRegion);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      countries = countries.filter(
        (c) =>
          c.name.toLowerCase().includes(query) ||
          c.capital.toLowerCase().includes(query) ||
          c.region.toLowerCase().includes(query)
      );
    }

    return countries;
  }, [searchQuery, selectedRegion]);

  const handleSelect = (country) => {
    if (multiSelect) {
      if (selectedCountries.includes(country.id)) {
        onSelect(selectedCountries.filter((id) => id !== country.id));
      } else {
        onSelect([...selectedCountries, country.id]);
      }
    } else {
      onSelect(country.id);
      onClose();
    }
  };

  const isSelected = (countryId) => {
    if (multiSelect) {
      return selectedCountries.includes(countryId);
    }
    return selectedCountries === countryId;
  };

  const renderCountryItem = ({ item }) => (
    <TouchableOpacity
      style={[styles.countryItem, isSelected(item.id) && styles.countryItemSelected]}
      onPress={() => handleSelect(item)}
      activeOpacity={0.7}
    >
      <Text style={styles.flag}>{item.flag}</Text>
      <View style={styles.countryInfo}>
        <Text style={styles.countryName}>{item.name}</Text>
        <Text style={styles.countryRegion}>{item.region}</Text>
      </View>
      {isSelected(item.id) && (
        <Ionicons name="checkmark-circle" size={24} color={Colors.primary} />
      )}
    </TouchableOpacity>
  );

  return (
    <Modal visible={visible} animationType="slide" transparent={false}>
      <SafeAreaView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={28} color={Colors.white} />
          </TouchableOpacity>
          <Text style={styles.title}>{title}</Text>
          {multiSelect && (
            <TouchableOpacity onPress={onClose} style={styles.doneButton}>
              <Text style={styles.doneText}>OK ({selectedCountries.length})</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Search */}
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color={Colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher un pays..."
            placeholderTextColor={Colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCorrect={false}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color={Colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>

        {/* Region filters */}
        <View style={styles.regionContainer}>
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={REGIONS}
            keyExtractor={(item) => item}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  styles.regionChip,
                  selectedRegion === item && styles.regionChipActive,
                ]}
                onPress={() => setSelectedRegion(item)}
              >
                <Text
                  style={[
                    styles.regionText,
                    selectedRegion === item && styles.regionTextActive,
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            )}
            contentContainerStyle={styles.regionList}
          />
        </View>

        {/* Country list */}
        <FlatList
          data={filteredCountries}
          keyExtractor={(item) => item.id}
          renderItem={renderCountryItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bgDark,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  closeButton: {
    padding: 4,
  },
  title: {
    fontSize: Theme.fontSize.xl,
    fontWeight: Theme.fontWeight.bold,
    color: Colors.white,
  },
  doneButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
  },
  doneText: {
    color: Colors.white,
    fontWeight: Theme.fontWeight.semiBold,
    fontSize: Theme.fontSize.sm,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgCard,
    marginHorizontal: Theme.spacing.md,
    marginTop: Theme.spacing.md,
    paddingHorizontal: Theme.spacing.md,
    borderRadius: Theme.borderRadius.md,
    height: 48,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    color: Colors.white,
    fontSize: Theme.fontSize.md,
  },
  regionContainer: {
    marginTop: Theme.spacing.md,
  },
  regionList: {
    paddingHorizontal: Theme.spacing.md,
    gap: 8,
  },
  regionChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.border,
    marginRight: 8,
  },
  regionChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  regionText: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.sm,
    fontWeight: Theme.fontWeight.medium,
  },
  regionTextActive: {
    color: Colors.white,
  },
  listContent: {
    paddingHorizontal: Theme.spacing.md,
    paddingTop: Theme.spacing.md,
    paddingBottom: Theme.spacing.xxl,
  },
  countryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: Theme.spacing.md,
    borderRadius: Theme.borderRadius.md,
    gap: 12,
  },
  countryItemSelected: {
    backgroundColor: 'rgba(233, 30, 99, 0.15)',
  },
  flag: {
    fontSize: 32,
  },
  countryInfo: {
    flex: 1,
  },
  countryName: {
    fontSize: Theme.fontSize.lg,
    fontWeight: Theme.fontWeight.semiBold,
    color: Colors.white,
  },
  countryRegion: {
    fontSize: Theme.fontSize.sm,
    color: Colors.textMuted,
    marginTop: 2,
  },
  separator: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginLeft: 56,
  },
});

export default CountryPicker;
