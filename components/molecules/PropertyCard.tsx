import { Label } from '@/components/atoms/Label'
import { useI18n } from '@/contexts/I18nContext'
import { useTheme } from '@/hooks/useTheme'
import { Property } from '@/shared/types/models'
import { Image } from 'expo-image'
import { StyleSheet, TouchableOpacity, View } from 'react-native'

interface PropertyCardProps {
  property: Property
  onPress?: () => void
  showDetails?: boolean
}

export const PropertyCard = ({
  property,
  onPress,
  showDetails = true,
}: PropertyCardProps) => {
  const { colors, spacing, borderRadius } = useTheme()
  const { i18n } = useI18n()

  const formatDate = (date: Date) => {
    return date.toLocaleDateString(i18n.language, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  return (
    <TouchableOpacity
      style={[
        styles.container,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderRadius: borderRadius.lg,
          padding: spacing.md,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.8}
      disabled={!onPress}
    >
      <View style={styles.content}>
        <View
          style={[
            styles.imageContainer,
            {
              backgroundColor: colors.backgroundSecondary,
              borderRadius: borderRadius.md,
              marginRight: spacing.md,
            },
          ]}
        >
          {property.image ? (
            <Image
              source={{ uri: property.image }}
              style={[styles.image, { borderRadius: borderRadius.md }]}
              resizeMode="cover"
            />
          ) : (
            <View
              style={[
                styles.placeholderImage,
                {
                  backgroundColor: colors.backgroundTertiary,
                  borderRadius: borderRadius.md,
                },
              ]}
            >
              <Label
                variant="secondary"
                size="small"
                style={{ color: colors.textTertiary }}
              >
                {i18n.t('properties:card.noImage')}
              </Label>
            </View>
          )}
        </View>

        <View style={styles.details}>
          <Label
            variant="primary"
            size="medium"
            weight="semibold"
            style={{ marginBottom: spacing.xs }}
            numberOfLines={1}
          >
            {property.name}
          </Label>

          {showDetails && (
            <>
              <View
                style={[styles.statsContainer, { marginBottom: spacing.xs }]}
              >
                <Label
                  variant="secondary"
                  size="small"
                  numberOfLines={1}
                  style={styles.statItem}
                >
                  {i18n.t('properties:card.managers')}:{' '}
                  {property.managers.length}
                </Label>
                <Label
                  variant="secondary"
                  size="small"
                  numberOfLines={1}
                  style={styles.statItem}
                >
                  {i18n.t('properties:card.investors')}:{' '}
                  {property.investors.length}
                </Label>
              </View>

              <Label variant="tertiary" size="small" numberOfLines={1}>
                {i18n.t('properties:card.created')}:{' '}
                {formatDate(property.createdAt)}
              </Label>
            </>
          )}
        </View>

        {onPress && (
          <View
            style={[
              styles.actionIndicator,
              {
                backgroundColor: colors.primary,
                borderRadius: borderRadius.round,
              },
            ]}
          >
            <Label
              variant="primary"
              size="small"
              style={{ color: colors.background }}
            >
              →
            </Label>
          </View>
        )}
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  imageContainer: {
    width: 80,
    height: 60,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  details: {
    flex: 1,
    justifyContent: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    flex: 1,
    marginRight: 8,
  },
  actionIndicator: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
