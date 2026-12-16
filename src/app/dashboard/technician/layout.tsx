import { requireRole } from '@/lib/core/server';
import React from 'react';

const TechnicianLayout = async ({ children }:{ children: React.ReactNode }) => {
    
    await requireRole("technician");

    return children;
};

export default TechnicianLayout;