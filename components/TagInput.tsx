import { View, Text, TextInput} from 'react-native'
import React, { useState } from 'react'
import tw from '~/tw.config'
import { useTheme } from '~/hooks/useTheme'
import AnimatedPressable from './Animations/AnimatedPressable'

type TagInputProps = {
    value: string
    onChangeText: (text: string) => void
    onBlur?: () => void
    color: string
    hasError?: boolean
}

const TagInput = ({ value, onChangeText, onBlur, color, hasError }: TagInputProps) => {
    const [currentInput, setCurrentInput] = useState('')
    // Chips; the forms load their values before rendering, so the initial value is enough
    const [tags, setTags] = useState(() => value ? value.split(' ').filter(tag => tag !== '') : [])
    const theme = useTheme()

    // The word being typed is part of the value too, so Save keeps it without a trailing space or comma
    const update = (nextTags: string[], pending: string) => {
        setTags(nextTags)
        setCurrentInput(pending)
        onChangeText([...nextTags, pending.trim()].filter(tag => tag !== '').join(' '))
    }

    const handleTextChange = (text: string) => {
        const lastChar = text.slice(-1)

        // If user types space or comma
        if (lastChar === ' ' || lastChar === ',') {
            const newTag = text.slice(0, -1).trim()
            if (newTag) update([...tags, newTag], '')
        } else {
            update(tags, text)
        }
    }

    const removeTag = (indexToRemove: number) => {
        update(tags.filter((_, index) => index !== indexToRemove), currentInput)
    }

    return (
        <View style={tw`flex flex-col`}>
            <View style={tw`flex flex-row flex-wrap gap-2 mb-2`}>
                {tags.map((tag, index) => (
                    <AnimatedPressable
                        key={index}
                        onPress={() => removeTag(index)}
                        style={[tw`flex-row items-center rounded-full px-2 py-1`, { backgroundColor: color + '70' }]}
                    >
                        <Text style={tw`font-HKGrotesk-Medium text-sm text-white mr-1`}>{tag}</Text>
                        <Text style={tw`font-HKGrotesk-Medium text-sm text-white`}>×</Text>
                     </AnimatedPressable>
                ))}
            </View>
            <TextInput
                style={[tw`font-HKGrotesk-Regular text-base w-full rounded-lg border p-2`, { backgroundColor: theme.colors.background.field, color: theme.colors.text.primary, borderColor: hasError ? theme.colors.status.danger : color + '40' }]}
                value={currentInput}
                onChangeText={handleTextChange}
                onBlur={onBlur}
                autoCapitalize="words"
                placeholder="Use space or comma to add tags"
                placeholderTextColor={theme.colors.text.secondary}
            />
        </View>
    )
}

export default TagInput 