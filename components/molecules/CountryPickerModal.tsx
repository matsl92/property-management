import { Label } from '@/components/atoms/Label'
import { COUNTRY_CODES, CountryCode } from '@/constants/countryCodes'
import { useI18n } from '@/contexts/I18nContext'
import { useTheme } from '@/hooks/useTheme'
import { useCallback } from 'react'
import {
  FlatList,
  Modal,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native'

interface CountryPickerModalProps {
  visible: boolean
  onClose: () => void
  onSelect: (country: CountryCode) => void
}

export const CountryPickerModal = ({
  visible,
  onClose,
  onSelect,
}: CountryPickerModalProps) => {
  const { i18n } = useI18n()
  const { colors, spacing } = useTheme()

  const handleCountrySelect = useCallback(
    (country: CountryCode) => {
      onSelect(country)
      onClose()
    },
    [onSelect, onClose],
  )

  const renderCountryItem = useCallback(
    ({ item }: { item: CountryCode }) => (
      <TouchableOpacity
        style={[
          styles.countryItem,
          {
            borderBottomColor: colors.borderSecondary,
            padding: spacing.md,
          },
        ]}
        onPress={() => handleCountrySelect(item)}
      >
        <Label size="large" style={{ marginRight: spacing.sm }}>
          {item.flag}
        </Label>
        <Label
          variant="primary"
          style={{ ...styles.countryName, marginLeft: spacing.md }}
        >
          {item.name}
        </Label>
        <Label variant="secondary">{item.dialCode}</Label>
      </TouchableOpacity>
    ),
    [colors.borderSecondary, spacing, handleCountrySelect],
  )

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <View
        style={[styles.modalContainer, { backgroundColor: colors.background }]}
      >
        <View
          style={[
            styles.modalHeader,
            {
              borderBottomColor: colors.border,
              padding: spacing.lg,
            },
          ]}
        >
          <Label variant="primary" size="large" weight="bold">
            {i18n.t('auth:signIn.countryPicker.title')}
          </Label>
          <TouchableOpacity style={{ padding: spacing.sm }} onPress={onClose}>
            <Label variant="primary" weight="semibold">
              {i18n.t('auth:signIn.countryPicker.close')}
            </Label>
          </TouchableOpacity>
        </View>
        <FlatList
          data={COUNTRY_CODES}
          renderItem={renderCountryItem}
          keyExtractor={item => item.code}
          style={styles.countryList}
        />
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
  },
  countryList: {
    flex: 1,
  },
  countryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
  },
  countryName: {
    flex: 1,
  },
})
