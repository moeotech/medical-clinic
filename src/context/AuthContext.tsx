import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Clinic, Branch, UserRole } from '../types';
import { dbService } from '../services/dbService';

interface AuthContextType {
  currentUser: User;
  currentClinic: Clinic;
  activeBranchId: string;
  setActiveBranchId: (branchId: string) => void;
  switchUserRole: (role: UserRole) => void;
  switchUser: (userId: string) => void;
  switchClinic: (clinicId: string) => void;
  allUsers: User[];
  allClinics: Clinic[];
  availableBranches: Branch[];
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const allUsers = dbService.getUsers('system');
  const allClinics = dbService.getClinics();

  const [currentUser, setCurrentUser] = useState<User>(() => {
    const savedUserId = localStorage.getItem('jclinic_active_user_id');
    const found = allUsers.find((u) => u.id === savedUserId);
    return found || allUsers.find((u) => u.role === 'clinic_owner') || allUsers[0];
  });

  const [currentClinic, setCurrentClinic] = useState<Clinic>(() => {
    const found = allClinics.find((c) => c.id === currentUser.clinicId);
    return found || allClinics[0];
  });

  const availableBranches = dbService.getBranches(currentClinic.id);

  const [activeBranchId, setActiveBranchId] = useState<string>(() => {
    const savedBranch = localStorage.getItem('jclinic_active_branch_id');
    if (savedBranch && availableBranches.some((b) => b.id === savedBranch)) {
      return savedBranch;
    }
    return availableBranches[0]?.id || 'branch-abdali';
  });

  useEffect(() => {
    localStorage.setItem('jclinic_active_user_id', currentUser.id);
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('jclinic_active_branch_id', activeBranchId);
  }, [activeBranchId]);

  const switchUser = (userId: string) => {
    const targetUser = allUsers.find((u) => u.id === userId);
    if (targetUser) {
      setCurrentUser(targetUser);
      const targetClinic = allClinics.find((c) => c.id === targetUser.clinicId);
      if (targetClinic) {
        setCurrentClinic(targetClinic);
        const branches = dbService.getBranches(targetClinic.id);
        if (branches.length > 0) setActiveBranchId(branches[0].id);
      }
    }
  };

  const switchUserRole = (role: UserRole) => {
    const targetUser = allUsers.find((u) => u.clinicId === currentClinic.id && u.role === role);
    if (targetUser) {
      setCurrentUser(targetUser);
    } else {
      // Fallback user with temporary role change
      setCurrentUser({
        ...currentUser,
        role,
      });
    }
  };

  const switchClinic = (clinicId: string) => {
    const targetClinic = allClinics.find((c) => c.id === clinicId);
    if (targetClinic) {
      setCurrentClinic(targetClinic);
      const clinicUsers = dbService.getUsers(clinicId);
      const nextUser = clinicUsers.find((u) => u.role === 'clinic_owner') || clinicUsers[0] || currentUser;
      setCurrentUser(nextUser);
      const branches = dbService.getBranches(clinicId);
      if (branches.length > 0) {
        setActiveBranchId(branches[0].id);
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        currentClinic,
        activeBranchId,
        setActiveBranchId,
        switchUserRole,
        switchUser,
        switchClinic,
        allUsers,
        allClinics,
        availableBranches,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
