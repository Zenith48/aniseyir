const firebaseConfig = {
    apiKey: "AIzaSyBXyYCsGzxhgeqWQbpvyPaFUZ1Gpf8B2vk",
    authDomain: "aniseyir.firebaseapp.com",
    projectId: "aniseyir",
    storageBucket: "aniseyir.appspot.com",
    messagingSenderId: "370778271281",
    appId: "1:370778271281:web:f9fff503646f102405ef10"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
import { collection, addDoc, query, where, getDocs } from 'firebase/firestore';

export async function registerUser(email, password, userName) {
    try {
        // Check if user already exists
        const usersRef = collection(db, 'users');
        const userQuery = query(usersRef, where('email', '==', email));
        const userSnapshot = await getDocs(userQuery);

        if (!userSnapshot.empty) {
            return {
                success: false,
                error: 'Bu email adresi zaten kullanımda!'
            };
        }

        // Create new user document
        const userDoc = await addDoc(collection(db, 'users'), {
            email: email,
            password: password,
            userName: userName,
            follow: "",
            likes: [""],
            createdAt: new Date().toISOString()
        });

        if (!userDoc.id) {
            throw new Error('Kullanıcı kaydı oluşturulamadı');
        }

        return {
            success: true,
            userData: {
                id: userDoc.id,
                email,
                userName,
                follow: "",
                likes: [""]
            }
        };
    } catch (error) {
        console.error('Error registering user:', error);
        return {
            success: false,
            error: error.message
        };
    }
}

export async function loginUser(email, password) {
    try {
        const usersRef = collection(db, 'users');
        const q = query(usersRef, 
            where('email', '==', email),
            where('password', '==', password)
        );
        
        const querySnapshot = await getDocs(q);
        
        if (!querySnapshot.empty) {
            const userData = {
                id: querySnapshot.docs[0].id,
                ...querySnapshot.docs[0].data()
            };
            return {
                success: true,
                userData: userData
            };
        } else {
            return {
                success: false,
                error: 'Kullanıcı bulunamadı veya şifre yanlış'
            };
        }
    } catch (error) {
        console.error('Login error:', error);
        return {
            success: false,
            error: error.message
        };
    }
}
