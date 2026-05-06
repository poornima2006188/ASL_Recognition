import React from 'react';
import { LoginSignup } from '@/components/ui/login-signup';

const AuthPage: React.FC = () => {
    return (
        <div className="flex items-center justify-center h-full w-full">
            <LoginSignup />
        </div>
    );
};

export default AuthPage;
