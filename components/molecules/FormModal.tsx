import { Label } from '@/components/atoms/Label'
import { useTheme } from '@/hooks/useTheme'
import { ReactNode } from 'react'
import { Modal, StyleSheet, TouchableOpacity, View } from 'react-native'

interface FormModalProps {
  visible: boolean
  title: string
  onClose: () => void
  children: ReactNode
  animationType?: 'slide' | 'fade' | 'none'
  presentationStyle?: 'pageSheet' | 'formSheet' | 'fullScreen'
  size?: 'compact' | 'default' | 'full'
}

export const FormModal = ({
  visible,
  title,
  onClose,
  children,
  animationType = 'slide',
  presentationStyle = 'pageSheet',
  size = 'default',
}: FormModalProps) => {
  const { colors, spacing, borderRadius } = useTheme()

  const resolvedPresentation: FormModalProps['presentationStyle'] =
    size === 'full' ? 'fullScreen' : presentationStyle

  const headerPaddingHorizontal = size === 'compact' ? spacing.md : spacing.lg
  const headerPaddingTop = size === 'compact' ? spacing.md : spacing.lg
  const headerPaddingBottom = size === 'compact' ? spacing.sm : spacing.md
  const titleFontSize = size === 'compact' ? 24 : 28
  const titleLineHeight = size === 'compact' ? 32 : 36

  return (
    <Modal
      visible={visible}
      animationType={animationType}
      presentationStyle={resolvedPresentation}
      onRequestClose={onClose}
    >
      <View
        style={[styles.modalContainer, { backgroundColor: colors.background }]}
      >
        <View
          style={[
            styles.modalHeader,
            {
              paddingHorizontal: headerPaddingHorizontal,
              paddingTop: headerPaddingTop,
              paddingBottom: headerPaddingBottom,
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
              style={{ fontSize: titleFontSize, lineHeight: titleLineHeight }}
            >
              {title}
            </Label>
            <TouchableOpacity
              style={[
                styles.closeButton,
                {
                  backgroundColor: colors.backgroundSecondary,
                  borderRadius: borderRadius.round,
                },
              ]}
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close modal"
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

        {children}
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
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
