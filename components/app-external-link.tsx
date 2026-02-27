import type { ComponentProps } from 'react'

import useFirebaseAnalytics from '@/hooks/useFirebaseAnalytics'
import { Href, Link } from 'expo-router'
import { openBrowserAsync } from 'expo-web-browser'
import { Platform } from 'react-native'

export type AppExternalLinkProps = Omit<ComponentProps<typeof Link>, 'href'> & {
  href: string
}

export function AppExternalLink({ href, children, style, ...rest }: AppExternalLinkProps) {
  const analytics = useFirebaseAnalytics()

  return (
    <Link
      target="_blank"
      {...rest}
      href={href as Href}
      onPress={async (event) => {
        if (Platform.OS !== 'web') {
          // Prevent the default behavior of linking to the default browser on native.
          event.preventDefault()
          // Open the link in an in-app browser.
          analytics.logNavigationButtonAction({ url: href }, 'external_link_click')
          await openBrowserAsync(href)
        }
      }}
      style={[style]}
    >
      {children}
    </Link>
  )
}
