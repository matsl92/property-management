import { Image } from 'expo-image'
import { Platform, StyleSheet, Text } from 'react-native'

import { Collapsible } from '@/components/Collapsible'
import { ExternalLink } from '@/components/ExternalLink'
import ParallaxScrollView from '@/components/ParallaxScrollView'
import { ThemedView } from '@/components/ThemedView'
import { IconSymbol } from '@/components/ui/IconSymbol'
import { useTheme } from '@/hooks/useTheme'

export default function TabTwoScreen() {
  const { colors } = useTheme()

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#D0D0D0', dark: '#353636' }}
      headerImage={
        <IconSymbol
          size={310}
          color="#808080"
          name="chevron.left.forwardslash.chevron.right"
          style={styles.headerImage}
        />
      }
    >
      <ThemedView style={styles.titleContainer}>
        <Text style={[styles.title, { color: colors.text }]}>Explore</Text>
      </ThemedView>
      <Text style={[styles.text, { color: colors.text }]}>
        This app includes example code to help you get started.
      </Text>
      <Collapsible title="File-based routing">
        <Text style={[styles.text, { color: colors.text }]}>
          This app has two screens:{' '}
          <Text style={[styles.semiBold, { color: colors.text }]}>
            app/(tabs)/index.tsx
          </Text>{' '}
          and{' '}
          <Text style={[styles.semiBold, { color: colors.text }]}>
            app/(tabs)/explore.tsx
          </Text>
        </Text>
        <Text style={[styles.text, { color: colors.text }]}>
          The layout file in{' '}
          <Text style={[styles.semiBold, { color: colors.text }]}>
            app/(tabs)/_layout.tsx
          </Text>{' '}
          sets up the tab navigator.
        </Text>
        <ExternalLink href="https://docs.expo.dev/router/introduction">
          <Text style={styles.link}>Learn more</Text>
        </ExternalLink>
      </Collapsible>
      <Collapsible title="Android, iOS, and web support">
        <Text style={[styles.text, { color: colors.text }]}>
          You can open this project on Android, iOS, and the web. To open the
          web version, press{' '}
          <Text style={[styles.semiBold, { color: colors.text }]}>w</Text> in
          the terminal running this project.
        </Text>
      </Collapsible>
      <Collapsible title="Images">
        <Text style={[styles.text, { color: colors.text }]}>
          For static images, you can use the{' '}
          <Text style={[styles.semiBold, { color: colors.text }]}>@2x</Text> and{' '}
          <Text style={[styles.semiBold, { color: colors.text }]}>@3x</Text>{' '}
          suffixes to provide files for different screen densities
        </Text>
        <Image
          source={require('@/assets/images/react-logo.png')}
          style={{ alignSelf: 'center' }}
        />
        <ExternalLink href="https://reactnative.dev/docs/images">
          <Text style={styles.link}>Learn more</Text>
        </ExternalLink>
      </Collapsible>
      <Collapsible title="Custom fonts">
        <Text style={[styles.text, { color: colors.text }]}>
          Open{' '}
          <Text style={[styles.semiBold, { color: colors.text }]}>
            app/_layout.tsx
          </Text>{' '}
          to see how to load{' '}
          <Text style={[styles.customFont, { color: colors.text }]}>
            custom fonts such as this one.
          </Text>
        </Text>
        <ExternalLink href="https://docs.expo.dev/versions/latest/sdk/font">
          <Text style={styles.link}>Learn more</Text>
        </ExternalLink>
      </Collapsible>
      <Collapsible title="Light and dark mode components">
        <Text style={[styles.text, { color: colors.text }]}>
          This template has light and dark mode support. The{' '}
          <Text style={[styles.semiBold, { color: colors.text }]}>
            useColorScheme()
          </Text>{' '}
          hook lets you inspect what the user&apos;s current color scheme is,
          and so you can adjust UI colors accordingly.
        </Text>
        <ExternalLink href="https://docs.expo.dev/develop/user-interface/color-themes/">
          <Text style={styles.link}>Learn more</Text>
        </ExternalLink>
      </Collapsible>
      <Collapsible title="Animations">
        <Text style={[styles.text, { color: colors.text }]}>
          This template includes an example of an animated component. The{' '}
          <Text style={[styles.semiBold, { color: colors.text }]}>
            components/HelloWave.tsx
          </Text>{' '}
          component uses the powerful{' '}
          <Text style={[styles.semiBold, { color: colors.text }]}>
            react-native-reanimated
          </Text>{' '}
          library to create a waving hand animation.
        </Text>
        {Platform.select({
          ios: (
            <Text style={[styles.text, { color: colors.text }]}>
              The{' '}
              <Text style={[styles.semiBold, { color: colors.text }]}>
                components/ParallaxScrollView.tsx
              </Text>{' '}
              component provides a parallax effect for the header image.
            </Text>
          ),
        })}
      </Collapsible>
    </ParallaxScrollView>
  )
}

const styles = StyleSheet.create({
  headerImage: {
    color: '#808080',
    bottom: -90,
    left: -35,
    position: 'absolute',
  },
  titleContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    lineHeight: 32,
  },
  text: {
    fontSize: 16,
    lineHeight: 24,
  },
  semiBold: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
  },
  link: {
    lineHeight: 30,
    fontSize: 16,
    color: '#0a7ea4',
  },
  customFont: {
    fontFamily: 'SpaceMono',
    fontSize: 16,
    lineHeight: 24,
  },
})
