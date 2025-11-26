import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  Alert, 
  StyleSheet, 
  TouchableOpacity, 
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Platform 
} from 'react-native';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { API_REGISTER, COLORS } from '../constants/Constants';

const RegisterScreen = ({ navigation }) => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();

  const validateForm = () => {
    if (!username.trim()) {
      Alert.alert("Validation Error", "Username is required.");
      return false;
    }
    if (!email.trim()) {
      Alert.alert("Validation Error", "Email is required.");
      return false;
    }
    if (!password) {
      Alert.alert("Validation Error", "Password is required.");
      return false;
    }
    if (password.length < 8) {
      Alert.alert("Validation Error", "Password must be at least 8 characters long.");
      return false;
    }
    if (password !== confirmPassword) {
      Alert.alert("Validation Error", "Passwords do not match.");
      return false;
    }
    return true;
  };

  const handleRegister = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      // First, register the user
      const registerResponse = await api.post('/api/register/', {
        username: username.trim(),
        email: email.trim(),
        password: password,
      });

      if (registerResponse.status === 201 || registerResponse.status === 200) {
        // Try to immediately obtain a token and sign in so user doesn't have to re-enter credentials
        try {
          const tokenResp = await api.post('/api/token/', {
            username: username.trim(),
            password: password,
          });
          const accessToken = tokenResp.data?.access;
          if (accessToken) {
            signIn(accessToken);
            return;
          }
        } catch (tokenErr) {
          // If token obtain fails, fall back to informing the user to sign in
          console.warn('Token obtain after register failed:', tokenErr.response?.data || tokenErr.message || tokenErr);
        }

        Alert.alert("Success", "Account created successfully! Please sign in.");
        navigation.navigate('Login');
      }
    } catch (error) {
      console.error("Registration Error:", error.response?.data || error.message);
      
      if (error.response?.status === 400) {
        const errors = error.response.data;
        if (errors.username) {
          Alert.alert("Registration Failed", `Username: ${errors.username[0]}`);
        } else if (errors.email) {
          Alert.alert("Registration Failed", `Email: ${errors.email[0]}`);
        } else if (errors.password) {
          Alert.alert("Registration Failed", `Password: ${errors.password[0]}`);
        } else {
          Alert.alert("Registration Failed", "Please check your input and try again.");
        }
      } else {
        Alert.alert("Registration Failed", "Could not create account. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.title}>CINESTACK</Text>
        <Text style={styles.subtitle}>Create your account</Text>

        <Text style={styles.label}>Username*</Text>
        <TextInput
          style={styles.input}
          placeholder="Choose a username"
          placeholderTextColor={COLORS.TEXT_MUTED}
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
          autoCorrect={false}
        />

        <Text style={styles.label}>Email*</Text>
        <TextInput
          style={styles.input}
          placeholder="your@email.com"
          placeholderTextColor={COLORS.TEXT_MUTED}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          autoCorrect={false}
        />

        <Text style={styles.label}>Password*</Text>
        <TextInput
          style={styles.input}
          placeholder="At least 8 characters"
          placeholderTextColor={COLORS.TEXT_MUTED}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <Text style={styles.label}>Confirm Password*</Text>
        <TextInput
          style={styles.input}
          placeholder="Re-enter your password"
          placeholderTextColor={COLORS.TEXT_MUTED}
          secureTextEntry
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          onSubmitEditing={handleRegister}
        />

        <TouchableOpacity 
          style={styles.button} 
          onPress={handleRegister} 
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={COLORS.TEXT_LIGHT} />
          ) : (
            <Text style={styles.buttonText}>Create Account</Text>
          )}
        </TouchableOpacity>

        <View style={styles.loginContainer}>
          <Text style={styles.loginText}>Already have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.loginLink}>Sign In</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND_DARK,
  },
  scrollContainer: {
    flexGrow: 1,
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
    marginBottom: 40,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.TEXT_LIGHT,
    marginBottom: 8,
    marginTop: 15,
  },
  input: {
    height: 50,
    backgroundColor: COLORS.CARD_DARK,
    color: COLORS.TEXT_LIGHT,
    paddingHorizontal: 15,
    borderRadius: 8,
    fontSize: 16,
    borderWidth: 1,
    borderColor: COLORS.PRIMARY_ACCENT + '20',
  },
  button: {
    backgroundColor: COLORS.PRIMARY_ACCENT,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 30,
    marginBottom: 20,
    minHeight: 50,
    justifyContent: 'center'
  },
  buttonText: {
    color: COLORS.BACKGROUND_DARK,
    fontSize: 18,
    fontWeight: 'bold',
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  loginText: {
    color: COLORS.TEXT_MUTED,
    fontSize: 14,
  },
  loginLink: {
    color: COLORS.PRIMARY_ACCENT,
    fontSize: 14,
    fontWeight: 'bold',
  },
});

export default RegisterScreen;