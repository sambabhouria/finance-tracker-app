import BackButton from '@/components/BackButton';
import Header from '@/components/Header';
import Input from '@/components/Input';
import ModalWraaper from '@/components/ModalWraaper';
import { colors, spacingY } from '@/constants/theme';
import { useAuth } from '@/contexts/authContext';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

const SearchModal = () => {
  const { user, updateUserData } = useAuth();
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const [search, setSearch] = useState('');

  return (
    <ModalWraaper style={{ backgroundColor: colors.neutral900 }}>
      <View style={styles.container}>
        <Header title={'Search'} leftIcon={<BackButton />} style={{ marginBottom: spacingY._10 }} />
        {/* form */}
        <ScrollView contentContainerStyle={styles.form}>
          <View style={styles.inputContainer}>
            <Input
              placeholder="search item...."
              value={search}
              placeholderTextColor={colors.neutral400}
              onChangeText={(value) => setSearch(value)}
              containerStyle={{
                backgroundColor: colors.neutral800,
              }}
            />
          </View>
        </ScrollView>
      </View>
    </ModalWraaper>
  );
};

export default SearchModal;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: spacingY._20,
  },

  form: {
    gap: spacingY._30,
    marginTop: spacingY._15,
  },

  inputContainer: {
    gap: spacingY._10,
  },
});
