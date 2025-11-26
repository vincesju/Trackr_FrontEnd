import React, { useState } from 'react';
import { View, Text, TextInput, Alert, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { API_TOKEN_OBTAIN, COLORS } from '../constants/Constants';

const LoginScreen = ({ navigation }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const { signIn } = useAuth();

    const handleLogin = async () => {
        if (!username || !password) {
            Alert.alert("Error", "Please enter both username and password.");
            return;
        }

        setLoading(true);
            try {
                const response = await api.post('/api/token/', {
                    username: username,
                    password: password,
                });

                const accessToken = response.data?.access;
            if (accessToken) {
                signIn(accessToken);
            } else {
                Alert.alert("Login Failed", "No access token received.");
            }
        } catch (error) {
            console.error("Login Error:", error.response?.data || error.message || error);
            Alert.alert("Login Failed", "Invalid username or password. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>CINESTACK</Text>
            <Text style={styles.subtitle}>Track your movie journey.</Text>

            <TextInput
                style={styles.input}
                placeholder="Username"
                placeholderTextColor={COLORS.TEXT_MUTED}
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
            />
            <TextInput
                style={styles.input}
                placeholder="Password"
                placeholderTextColor={COLORS.TEXT_MUTED}
                secureTextEntry
                value={password}
                onChangeText={setPassword}
            />

            <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
                {loading ? (
                    <ActivityIndicator color={COLORS.TEXT_LIGHT} />
                ) : (
                    <Text style={styles.buttonText}>Sign In</Text>
                )}
            </TouchableOpacity>

            <TouchableOpacity onPress={() => navigation?.navigate('Register')}>
                <Text style={styles.signupText}>Don't have an account? Sign Up</Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.BACKGROUND_DARK,
        justifyContent: 'center',
        padding: 30,
    },
    title: {
        fontSize: 40,
        fontWeight: '900',
        color: COLORS.PRIMARY_ACCENT,
        textAlign: 'center',
        marginBottom: 10,
        letterSpacing: 2,
    },
    subtitle: {
        fontSize: 16,
        color: COLORS.TEXT_MUTED,
        textAlign: 'center',
        marginBottom: 50,
    },
    input: {
        height: 50,
        backgroundColor: COLORS.CARD_DARK,
        color: COLORS.TEXT_LIGHT,
        paddingHorizontal: 15,
        borderRadius: 8,
        marginBottom: 15,
        fontSize: 16,
        borderWidth: 1,
        borderColor: COLORS.PRIMARY_ACCENT + '20',
    },
    button: {
        backgroundColor: COLORS.PRIMARY_ACCENT,
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 20,
        marginBottom: 20,
        minHeight: 50,
        justifyContent: 'center'
    },
    buttonText: {
        color: COLORS.BACKGROUND_DARK,
        fontSize: 18,
        fontWeight: 'bold',
    },
    signupText: {
        color: COLORS.PRIMARY_ACCENT,
        textAlign: 'center',
        fontSize: 14,
        marginTop: 10,
    }
});

export default LoginScreen;