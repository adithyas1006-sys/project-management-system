import React from "react";
import{Routes,Route,Navigate}from'react-router-dom';
import{useAuth}from'./context/AuthContext';
import Protected from'./components/Protected';
import AppLayout from'./layouts/AppLayout';
import Auth from'./pages/Auth';
import Dashboard from'./pages/Dashboard';
import Projects from'./pages/Projects';
import Tasks from'./pages/Tasks';
import{Team,Calendar,Reports,Notifications}from'./pages/MorePages';
export default function App(){const{user}=useAuth();return <Routes><Route path="/login" element={user?<Navigate to="/"/>:<Auth mode="login"/>}/><Route path="/register" element={user?<Navigate to="/"/>:<Auth mode="register"/>}/><Route element={<Protected><AppLayout/></Protected>}><Route path="/" element={<Dashboard/>}/><Route path="/projects" element={<Projects/>}/><Route path="/tasks" element={<Tasks/>}/><Route path="/team" element={<Team/>}/><Route path="/calendar" element={<Calendar/>}/><Route path="/reports" element={<Reports/>}/><Route path="/notifications" element={<Notifications/>}/></Route><Route path="*" element={<Navigate to="/"/>}/></Routes>}
