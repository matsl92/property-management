import { Label } from '@/components/atoms/Label'
import { FormModal } from '@/components/molecules/FormModal'
import { PropertyForm } from '@/components/molecules/PropertyForm'
import { IconSymbol } from '@/components/ui/IconSymbol'
import { useBottomTabOverflow } from '@/components/ui/TabBarBackground'
import { useI18n } from '@/contexts/I18nContext'
import { useProperty } from '@/contexts/PropertyContext'
import { useUser } from '@/contexts/UserContext'
import { useTheme } from '@/hooks/useTheme'
import { Property } from '@/shared/types/models'
import { Image } from 'expo-image'
import { Stack, useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { FlatList, StyleSheet, TouchableOpacity, View } from 'react-native'

type TabOption = 'records' | 'statistics'

export const PropertyDetailsPage = () => {
  const { colors, spacing, borderRadius } = useTheme()
  const { i18n } = useI18n()
  const { getPropertyById } = useProperty()
  const { propertyId } = useLocalSearchParams<{ propertyId: string }>()
  const [activeTab, setActiveTab] = useState<TabOption>('records')
  const [isEditModalVisible, setIsEditModalVisible] = useState(false)
  const bottomTabOverflow = useBottomTabOverflow()
  const { user } = useUser()

  const property = getPropertyById(propertyId || '')

  if (!property) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Stack.Screen
          options={{
            headerShown: true,
            title: i18n.t('properties:details.notFound'),
            headerBackTitle: i18n.t('properties:page.title'),
          }}
        />
        <View style={[styles.errorContainer, { padding: spacing.xl }]}>
          <Label variant="primary" size="large" align="center">
            {i18n.t('properties:details.notFound')}
          </Label>
        </View>
      </View>
    )
  }

  const handleAddRecord = () => {
    console.log('Add record pressed')
    // TODO: Implement add record functionality
  }

  const handleEditAction = () => {
    setIsEditModalVisible(true)
  }

  const handleFormSuccess = (data: Partial<Property>) => {
    console.log('Property updated successfully:', data)
    setIsEditModalVisible(false)
  }

  const handleFormError = (error: Error) => {
    console.error('Failed to update property:', error)
  }

  const handleFormCancel = () => {
    setIsEditModalVisible(false)
  }

  const renderTabButton = (option: TabOption, title: string) => (
    <TouchableOpacity
      style={[
        styles.tabButton,
        {
          backgroundColor:
            activeTab === option
              ? colors.background
              : colors.backgroundSecondary,
          borderRadius: borderRadius.md,
          paddingHorizontal: spacing.lg,
          paddingVertical: spacing.md,
          marginRight: spacing.sm,
        },
      ]}
      onPress={() => setActiveTab(option)}
    >
      <Label
        variant="primary"
        size="medium"
        weight="medium"
        style={{
          color: activeTab === option ? colors.primary : colors.text,
        }}
      >
        {title}
      </Label>
    </TouchableOpacity>
  )

  const renderEmptyList = () => (
    <View style={[styles.emptyContainer, { padding: spacing.xl }]}>
      <Label variant="secondary" size="medium" align="center">
        {activeTab === 'records'
          ? i18n.t('properties:details.empty.records.title')
          : i18n.t('properties:details.empty.statistics.title')}
      </Label>
      <Label
        variant="tertiary"
        size="small"
        align="center"
        style={{ marginTop: spacing.sm }}
      >
        {activeTab === 'records'
          ? i18n.t('properties:details.empty.records.subtitle')
          : i18n.t('properties:details.empty.statistics.subtitle')}
      </Label>
    </View>
  )

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Stack.Screen
        options={{
          headerShown: true,
          title: property.name,
          headerBackTitle: i18n.t('properties:page.title'),
        }}
      />
      <View
        style={[
          styles.propertyHeader,
          {
            paddingHorizontal: spacing.lg,
            paddingVertical: spacing.lg,
          },
        ]}
      >
        <View style={styles.propertyInfo}>
          {property.image ? (
            <Image
              source={{ uri: property.image }}
              style={[styles.propertyImage, { borderRadius: borderRadius.md }]}
              contentFit="cover"
            />
          ) : (
            <View
              style={[
                styles.propertyImagePlaceholder,
                {
                  backgroundColor: colors.backgroundSecondary,
                  borderRadius: borderRadius.md,
                },
              ]}
            />
          )}
          <View style={[styles.propertyDetails, { marginLeft: spacing.md }]}>
            <Label
              variant="primary"
              size="xlarge"
              weight="bold"
              style={{ marginBottom: spacing.xs }}
            >
              {property.name}
            </Label>
            <Label variant="secondary" size="medium">
              {i18n.t('properties:details.header.address')}
            </Label>
          </View>
          {property.managers.includes(user.id) && (
            <TouchableOpacity
              style={[
                styles.editButton,
                {
                  backgroundColor: colors.backgroundSecondary,
                  borderRadius: borderRadius.md,
                  marginTop: spacing.sm,
                },
              ]}
              onPress={handleEditAction}
            >
              <IconSymbol name="pencil" size={20} color={colors.text} />
            </TouchableOpacity>
          )}
        </View>
        <View
          style={[
            styles.tabContainer,
            {
              marginTop: spacing.lg,
              borderRadius: borderRadius.lg,
              padding: spacing.xs,
            },
          ]}
        >
          {renderTabButton(
            'records',
            i18n.t('properties:details.tabs.records'),
          )}
          {renderTabButton(
            'statistics',
            i18n.t('properties:details.tabs.statistics'),
          )}
        </View>
      </View>
      <FlatList
        data={[]} // Empty for now
        renderItem={() => null}
        keyExtractor={(item, index) => index.toString()}
        contentContainerStyle={[
          styles.listContainer,
          {
            paddingHorizontal: spacing.lg,
            paddingBottom: bottomTabOverflow + spacing.xl + 60,
            flexGrow: 1,
          },
        ]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmptyList()}
      />
      <TouchableOpacity
        style={[
          styles.fab,
          {
            backgroundColor: colors.primary,
            bottom: bottomTabOverflow + spacing.lg,
            right: spacing.lg,
            borderRadius: 28,
            shadowColor: colors.text,
          },
        ]}
        onPress={handleAddRecord}
        activeOpacity={0.8}
      >
        <Label
          variant="primary"
          size="xlarge"
          weight="bold"
          style={{ color: colors.background, fontSize: 24 }}
        >
          +
        </Label>
      </TouchableOpacity>
      <FormModal
        visible={isEditModalVisible}
        title={i18n.t('properties:form.update.title')}
        onClose={handleFormCancel}
        size="default"
        presentationStyle="pageSheet"
        animationType="slide"
      >
        <PropertyForm
          formData={property}
          variant="update"
          onSubmitSuccess={handleFormSuccess}
          onSubmitError={handleFormError}
          onCancel={handleFormCancel}
        />
      </FormModal>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  propertyHeader: {
    backgroundColor: 'transparent',
  },
  propertyInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  propertyImage: {
    width: 80,
    height: 80,
  },
  propertyImagePlaceholder: {
    width: 80,
    height: 80,
  },
  propertyDetails: {
    flex: 1,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  tabButton: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  listContainer: {
    flexGrow: 1,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fab: {
    position: 'absolute',
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  editButton: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
