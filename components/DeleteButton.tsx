import { Alert, Text } from 'react-native'
import React from 'react'
import tw from '~/tw.config'
import { Trash2 } from 'lucide-react-native'
import { useTheme } from '~/hooks/useTheme';
import AnimatedPressable from './Animations/AnimatedPressable';
import { getApiErrorMessage } from '~/api/axios'

interface DeleteButtonProps {
    onPress: () => Promise<void> | void;
}

const DeleteButton = ({ onPress }: DeleteButtonProps) => {
    const theme = useTheme()

    // Deleting is permanent on the server, so ask first and tell the user if it failed
    const confirmDelete = () => {
        Alert.alert("Delete this record?", "It will be permanently deleted from your server.", [
            { text: "Cancel", style: "cancel" },
            {
                text: "Delete", style: "destructive", onPress: async () => {
                    try {
                        await onPress()
                    } catch (error) {
                        Alert.alert("Record not deleted", getApiErrorMessage(error))
                    }
                }
            },
        ])
    }

    return (
        <AnimatedPressable
            style={[tw`mt-2 p-3 rounded-2xl flex-row justify-center items-center`, { backgroundColor: theme.colors.status.danger + "90"}]}
            onPress={confirmDelete}>
            <Trash2 size={20} color="white" />
            <Text style={tw`text-white font-HKGrotesk-Medium text-base ml-2`}>Delete Record</Text>
        </AnimatedPressable>
    )
}

export default DeleteButton
