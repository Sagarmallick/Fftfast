import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  TouchableOpacity,
  Modal,
  Pressable,
  Animated,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from './ui/text';
import { supabase } from '../lib/supabase';

interface AvatarDropdownProps {
  /** Optional override for the display name shown in the dropdown */
  displayName?: string;
}

/**
 * Premium avatar button with animated dropdown menu.
 * Designed to fit the premium pitch-black visual layout of the app.
 */
export function AvatarDropdown({ displayName: displayNameProp }: AvatarDropdownProps) {
  const [open, setOpen] = useState(false);
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const insets = useSafeAreaInsets();

  useEffect(() => {
    // Fetch user metadata from current Supabase session
    (async () => {
      try {
        const { data } = await supabase.auth.getUser();
        const user = data?.user;
        if (user) {
          setUserEmail(user.email || '');
          const meta = user.user_metadata;
          setUserName(
            displayNameProp ||
              meta?.display_name ||
              meta?.full_name ||
              meta?.name ||
              user.email?.split('@')[0] ||
              'User',
          );
        }
      } catch {
        // Session might not be ready yet — ignore
      }
    })();
  }, [displayNameProp]);

  const initials = userName
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || '?';

  const openDropdown = () => {
    setOpen(true);
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 180,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 100,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const closeDropdown = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 120,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 0.9,
        duration: 120,
        useNativeDriver: true,
      }),
    ]).start(() => setOpen(false));
  };

  const handleSignOut = async () => {
    closeDropdown();
    // Small delay to let the animation finish before the auth state change
    setTimeout(async () => {
      await supabase.auth.signOut();
    }, 150);
  };

  // Header content is ~70px (padding py-4 + avatar height 38)
  const dropdownTopPosition = insets.top + 68;

  // Statically use standard CRED-style dark palette
  const colors = {
    bg: '#0f0f12',
    border: 'rgba(255,255,255,0.08)',
    text: '#fafafa',
    subtext: 'rgba(255,255,255,0.45)',
    divider: 'rgba(255,255,255,0.06)',
    primary: '#00e676',
    avatarBg: '#00e676',
    avatarText: '#050505',
  };

  return (
    <View>
      {/* ─── Avatar Button ─── */}
      <TouchableOpacity
        onPress={openDropdown}
        activeOpacity={0.7}
        style={{
          width: 38,
          height: 38,
          borderRadius: 19,
          backgroundColor: colors.avatarBg,
          justifyContent: 'center',
          alignItems: 'center',
          // Subtle neon glow
          shadowColor: colors.avatarBg,
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: 0.45,
          shadowRadius: 8,
          elevation: 6,
        }}
      >
        <Text
          style={{
            color: colors.avatarText,
            fontSize: 14,
            fontWeight: '900',
            letterSpacing: 1,
          }}
        >
          {initials}
        </Text>
      </TouchableOpacity>

      {/* ─── Dropdown Modal ─── */}
      <Modal
        visible={open}
        transparent
        animationType="none"
        onRequestClose={closeDropdown}
      >
        <Pressable
          style={{ flex: 1 }}
          onPress={closeDropdown}
        >
          <Animated.View
            style={{
              position: 'absolute',
              top: dropdownTopPosition,
              right: 16,
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
              // Premium card style adapting to theme
              backgroundColor: colors.bg,
              borderWidth: 1,
              borderColor: colors.border,
              minWidth: 160,
              maxWidth: 200,
              // Sharp shadow for depth
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 12 },
              shadowOpacity: 0.6,
              shadowRadius: 24,
              elevation: 20,
            }}
          >
            {/* ── User Info Section ── */}
            <View
              style={{
                paddingHorizontal: 12,
                paddingTop: 12,
                paddingBottom: 10,
                borderBottomWidth: 1,
                borderBottomColor: colors.divider,
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                {/* Mini avatar in dropdown */}
                <View
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 14,
                    backgroundColor: colors.avatarBg,
                    justifyContent: 'center',
                    alignItems: 'center',
                    marginRight: 8,
                  }}
                >
                  <Text
                    style={{
                      color: colors.avatarText,
                      fontSize: 10,
                      fontWeight: '900',
                      letterSpacing: 0.5,
                    }}
                  >
                    {initials}
                  </Text>
                </View>

                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      color: colors.text,
                      fontSize: 12,
                      fontWeight: '800',
                      letterSpacing: 0.3,
                    }}
                    numberOfLines={1}
                  >
                    {userName}
                  </Text>
                  {userEmail ? (
                    <Text
                      style={{
                        color: colors.subtext,
                        fontSize: 9,
                        marginTop: 1,
                        letterSpacing: 0.2,
                      }}
                      numberOfLines={1}
                    >
                      {userEmail}
                    </Text>
                  ) : null}
                </View>
              </View>
            </View>

            {/* ── Sign Out Button ── */}
            <TouchableOpacity
              onPress={handleSignOut}
              activeOpacity={0.6}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingHorizontal: 12,
                paddingVertical: 12,
              }}
            >
              <Text
                style={{
                  fontSize: 13,
                  marginRight: 8,
                }}
              >
                🚪
              </Text>
              <Text
                style={{
                  color: '#ef4444',
                  fontSize: 11,
                  fontWeight: '900',
                  letterSpacing: 1,
                  textTransform: 'uppercase',
                }}
              >
                Sign Out
              </Text>
            </TouchableOpacity>
          </Animated.View>
        </Pressable>
      </Modal>
    </View>
  );
}
