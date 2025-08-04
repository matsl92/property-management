import { Button } from '@/components/atoms/Button'
import { Label } from '@/components/atoms/Label'
import { PropertyCard } from '@/components/molecules/PropertyCard'
import { PropertyForm } from '@/components/molecules/PropertyForm'
import { useBottomTabOverflow } from '@/components/ui/TabBarBackground'
import { useI18n } from '@/contexts/I18nContext'
import { useProperty } from '@/contexts/PropertyContext'
import { useTheme } from '@/hooks/useTheme'
import { Property } from '@/shared/types/models'
import { useState } from 'react'
import {
  FlatList,
  Modal,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

type SortOption = 'propertyName' | 'nextRent'

export const PropertiesPage = () => {
  const { colors, spacing, borderRadius } = useTheme()
  const { getAllProperties } = useProperty()
  const { i18n } = useI18n()
  const [sortBy, setSortBy] = useState<SortOption>('propertyName')
  const [showForm, setShowForm] = useState(false)
  const bottomTabOverflow = useBottomTabOverflow()
  const insets = useSafeAreaInsets()

  const properties = getAllProperties()

  const sortedProperties = [...properties].sort((a, b) => {
    switch (sortBy) {
      case 'propertyName':
        return a.name.localeCompare(b.name)
      case 'nextRent':
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      default:
        return 0
    }
  })

  const handleAddProperty = () => {
    setShowForm(true)
  }

  const handlePropertyPress = (propertyId: string) => {
    console.log('Property pressed:', propertyId)
  }

  const handleFormSuccess = (data: Partial<Property>) => {
    console.log('Property created successfully:', data)
    setShowForm(false)
  }

  const handleFormError = (error: Error) => {
    console.error('Failed to create property:', error)
  }

  const handleFormCancel = () => {
    setShowForm(false)
  }

  const renderPropertyCard = ({ item }: { item: any }) => (
    <PropertyCard
      property={item}
      onPress={() => handlePropertyPress(item.id)}
      showDetails={true}
    />
  )

  const renderItemSeparator = () => <View style={{ height: spacing.md }} />

  const renderSortButton = (option: SortOption, translationKey: string) => (
    <TouchableOpacity
      style={[
        styles.sortButton,
        {
          backgroundColor:
            sortBy === option ? colors.primary : colors.backgroundSecondary,
          borderRadius: borderRadius.md,
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.sm,
          marginLeft: spacing.sm,
        },
      ]}
      onPress={() => setSortBy(option)}
    >
      <Label
        variant="primary"
        size="small"
        weight="medium"
        style={{
          color: sortBy === option ? colors.background : colors.text,
        }}
      >
        {i18n.t(translationKey)}
      </Label>
    </TouchableOpacity>
  )

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingHorizontal: spacing.lg,
            paddingTop: insets.top + spacing.lg,
            paddingBottom: spacing.lg,
          },
        ]}
      >
        <Label
          variant="primary"
          size="xlarge"
          weight="bold"
          style={{ marginBottom: spacing.md, fontSize: 32, lineHeight: 40 }}
        >
          {i18n.t('properties:page.title')}
        </Label>

        <View style={styles.sortSection}>
          <Label
            variant="secondary"
            size="small"
            style={{ marginRight: spacing.sm }}
          >
            {i18n.t('properties:page.sort.label')}
          </Label>
          <View style={styles.sortButtons}>
            {renderSortButton('nextRent', 'properties:page.sort.nextRent')}
            {renderSortButton(
              'propertyName',
              'properties:page.sort.propertyName',
            )}
          </View>
        </View>
      </View>

      <FlatList
        data={sortedProperties}
        renderItem={renderPropertyCard}
        keyExtractor={item => item.id}
        contentContainerStyle={[
          styles.listContainer,
          {
            paddingHorizontal: spacing.lg,
            paddingBottom: bottomTabOverflow + spacing.xl + 60,
          },
        ]}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={renderItemSeparator}
        ListEmptyComponent={
          <View
            style={[
              styles.emptyState,
              {
                backgroundColor: colors.card,
                borderRadius: borderRadius.lg,
                padding: spacing.xl,
                marginTop: spacing.xl,
              },
            ]}
          >
            <Label
              variant="secondary"
              size="medium"
              align="center"
              style={{ marginBottom: spacing.sm }}
            >
              {i18n.t('properties:page.empty.title')}
            </Label>
            <Label variant="tertiary" size="small" align="center">
              {i18n.t('properties:page.empty.subtitle')}
            </Label>
          </View>
        }
      />
      <View
        style={[
          styles.floatingButton,
          {
            bottom: bottomTabOverflow + spacing.lg,
            left: spacing.lg,
            right: spacing.lg,
            shadowColor: colors.text,
          },
        ]}
      >
        <Button
          title={i18n.t('properties:page.actions.addProperty')}
          onPress={handleAddProperty}
          variant="primary"
          size="medium"
        />
      </View>
      <Modal
        visible={showForm}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={handleFormCancel}
      >
        <View
          style={[
            styles.modalContainer,
            { backgroundColor: colors.background },
          ]}
        >
          <View
            style={[
              styles.modalHeader,
              {
                paddingHorizontal: spacing.lg,
                paddingTop: spacing.lg,
                paddingBottom: spacing.md,
                borderBottomColor: colors.border,
                borderBottomWidth: 1,
              },
            ]}
          >
            <View style={styles.modalHeaderContent}>
              <Label
                variant="primary"
                size="xlarge"
                weight="bold"
                style={{ fontSize: 28, lineHeight: 36 }}
              >
                {i18n.t('properties:form.create.title')}
              </Label>
              <TouchableOpacity
                style={[
                  styles.closeButton,
                  {
                    backgroundColor: colors.backgroundSecondary,
                    borderRadius: borderRadius.round,
                  },
                ]}
                onPress={handleFormCancel}
              >
                <Label
                  variant="primary"
                  size="medium"
                  weight="bold"
                  style={{ color: colors.text }}
                >
                  ×
                </Label>
              </TouchableOpacity>
            </View>
          </View>
          <PropertyForm
            variant="create"
            onSubmitSuccess={handleFormSuccess}
            onSubmitError={handleFormError}
            onCancel={handleFormCancel}
          />
        </View>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    backgroundColor: 'transparent',
  },
  sortSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sortButtons: {
    flexDirection: 'row',
  },
  sortButton: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContainer: {
    flexGrow: 1,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  floatingButton: {
    position: 'absolute',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    backgroundColor: 'transparent',
  },
  modalHeaderContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  closeButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
