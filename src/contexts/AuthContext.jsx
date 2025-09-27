import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  sendEmailVerification,
  deleteUser,
  sendPasswordResetEmail
} from 'firebase/auth';
import { 
  collection, 
  doc, 
  deleteDoc,
  query,
  where,
  getDocs
} from 'firebase/firestore';
import { auth, db } from '../firebase/config';

const AuthContext = createContext();

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  // Send email verification
  const sendVerificationEmail = async () => {
    if (!currentUser) return;
    
    try {
      await sendEmailVerification(currentUser);
      return { success: true, message: 'Verification email sent successfully!' };
    } catch (error) {
      console.error('Error sending verification email:', error);
      return { success: false, message: error.message };
    }
  };

  // Delete user account and all their data
  const deleteUserAccount = async () => {
    if (!currentUser) return;
    
    try {
      // First, delete all user's todos from Firestore
      const todosQuery = query(
        collection(db, 'todos'),
        where('userId', '==', currentUser.uid)
      );
      
      const querySnapshot = await getDocs(todosQuery);
      const deletePromises = querySnapshot.docs.map(async (document) => {
        await deleteDoc(doc(db, 'todos', document.id));
      });
      
      await Promise.all(deletePromises);
      
      // Then delete the user account
      await deleteUser(currentUser);
      
      return { success: true, message: 'Account deleted successfully!' };
    } catch (error) {
      console.error('Error deleting account:', error);
      
      // If user needs to reauthenticate, provide specific message
      if (error.code === 'auth/requires-recent-login') {
        return { 
          success: false, 
          message: 'Please log out and log back in before deleting your account.' 
        };
      }
      
      return { success: false, message: error.message };
    }
  };

  // Check if account is older than 7 days and not verified
  const shouldWarnAboutDeletion = () => {
    if (!currentUser || currentUser.emailVerified) return false;
    
    const accountCreationTime = new Date(currentUser.metadata.creationTime);
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    return accountCreationTime < sevenDaysAgo;
  };

  // Get days remaining until auto-deletion
  const getDaysUntilDeletion = () => {
    if (!currentUser || currentUser.emailVerified) return null;
    
    const accountCreationTime = new Date(currentUser.metadata.creationTime);
    const deletionDate = new Date(accountCreationTime);
    deletionDate.setDate(deletionDate.getDate() + 7);
    
    const now = new Date();
    const timeDiff = deletionDate - now;
    const daysRemaining = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
    
    return Math.max(0, daysRemaining);
  };

  function signup(email, password) {
    setAuthError(null);
    return createUserWithEmailAndPassword(auth, email, password)
      .then(async (userCredential) => {
        // Send verification email after signup
        await sendEmailVerification(userCredential.user);
        return userCredential;
      })
      .catch(error => {
        setAuthError(error);
        throw error;
      });
  }

  function login(email, password) {
    setAuthError(null);
    return signInWithEmailAndPassword(auth, email, password)
      .catch(error => {
        setAuthError(error);
        throw error;
      });
  }

  function logout() {
    setAuthError(null);
    return signOut(auth)
      .catch(error => {
        setAuthError(error);
        throw error;
      });
  }

  // Auto-delete unverified accounts (client-side check on login)
  useEffect(() => {
    const checkAndDeleteUnverifiedAccount = async (user) => {
      if (user && !user.emailVerified) {
        const accountCreationTime = new Date(user.metadata.creationTime);
        const fourteenDaysAgo = new Date();
        fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14); // 14 days for safety margin
        
        if (accountCreationTime < fourteenDaysAgo) {
          try {
            // Delete user's todos first
            const todosQuery = query(
              collection(db, 'todos'),
              where('userId', '==', user.uid)
            );
            
            const querySnapshot = await getDocs(todosQuery);
            const deletePromises = querySnapshot.docs.map(async (document) => {
              await deleteDoc(doc(db, 'todos', document.id));
            });
            
            await Promise.all(deletePromises);
            
            // Then delete user account
            await deleteUser(user);
            console.log('Auto-deleted unverified account:', user.email);
          } catch (error) {
            console.error('Error auto-deleting unverified account:', error);
          }
        }
      }
    };

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        await checkAndDeleteUnverifiedAccount(user);
      }
      setCurrentUser(user);
      setLoading(false);
      setAuthError(null);
    }, (error) => {
      console.error('Auth state change error:', error);
      setAuthError(error);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    authError,
    signup,
    login,
    logout,
    sendVerificationEmail,
    deleteUserAccount,
    shouldWarnAboutDeletion,
    getDaysUntilDeletion
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}