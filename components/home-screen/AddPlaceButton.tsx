import { CustomTheme } from '@/constants/theme';
import React from 'react';
import { StyleSheet } from 'react-native';
import { FAB } from 'react-native-paper';

interface AddPlaceButtonProps {
    onPress: () => void;
}

export default function AddPlaceButton({ onPress }: AddPlaceButtonProps) {
    return (
        <FAB
            icon="plus"
            style={styles.fab}
            color="white"
            onPress={onPress}
        />
    );
}

const styles = StyleSheet.create({
    fab: {
        position: 'absolute',
        margin: 16,
        right: 0,
        bottom: 0,
        backgroundColor: CustomTheme.primary,
        borderRadius: 16,
    },
});
