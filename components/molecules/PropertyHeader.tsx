import { Label } from '@/components/atoms/Label'
import { IconSymbol } from '@/components/ui/IconSymbol'
import { useI18n } from '@/contexts/I18nContext'
import { useTheme } from '@/hooks/useTheme'
import { Property } from '@/shared/types/local'
import { Image } from 'expo-image'
import { StyleSheet, TouchableOpacity, View } from 'react-native'

interface PropertyHeaderProps {
  property: Property
  canEdit: boolean
  onEdit: () => void
}

export const PropertyHeader = ({
  property,
  canEdit,
  onEdit,
}: PropertyHeaderProps) => {
  const { colors, spacing, borderRadius } = useTheme()
  const { i18n } = useI18n()

  return (
    <View style={styles.container}>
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
      {canEdit && (
        <TouchableOpacity
          style={[
            styles.editButton,
            {
              backgroundColor: colors.backgroundSecondary,
              borderRadius: borderRadius.md,
              marginTop: spacing.sm,
              width: spacing.xl,
              height: spacing.xl,
            },
          ]}
          onPress={onEdit}
        >
          <IconSymbol name="pencil" size={20} color={colors.text} />
        </TouchableOpacity>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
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
  editButton: {
    position: 'absolute',
    top: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
