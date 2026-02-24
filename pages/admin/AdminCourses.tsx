
import React, { useEffect, useState } from 'react';
import { GlassCard, PrimaryButton, InputField } from '../../components/UIComponents';
import { getCourses, addCourse, deleteCourse } from '../../services/mockBackend';
import { Course } from '../../types';
import { XCircle, CheckCircle, AlertTriangle } from 'lucide-react';

const Toast = ({ message, type }: { message: string, type: 'success' | 'error' }) => (
    <div className={`fixed top-4 right-4 z-50 px-6 py-3 rounded-lg shadow-xl flex items-center gap-2 animate-bounce ${type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
        {type === 'success' ? <CheckCircle size={20} /> : <AlertTriangle size={20} />}
        {message}
    </div>
);

export const AdminCourses = () => {
    const [courses, setCourses] = useState<Course[]>([]);
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState<Partial<Course>>({ title: '', price: 0, description: '', difficulty: 'Beginner', thumbnail: '', isPublished: true });
    const [notification, setNotification] = useState<{message: string, type: 'success'|'error'} | null>(null);

    const notify = (message: string, type: 'success' | 'error' = 'success') => {
        setNotification({ message, type });
        setTimeout(() => setNotification(null), 3000);
    };
    
    const refresh = () => getCourses().then(setCourses);
    useEffect(() => { refresh(); }, []);

    const handleSubmit = async (e: any) => {
        e.preventDefault();
        await addCourse(form as Course);
        notify('Course added successfully', 'success');
        setShowModal(false);
        refresh();
    };

    return (
        <div className="relative">
            {notification && <Toast message={notification.message} type={notification.type} />}
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-white">Manage Courses</h2>
                <PrimaryButton onClick={() => setShowModal(true)}>+ Add New Course</PrimaryButton>
            </div>

            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
                    <GlassCard className="w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between mb-4"><h3 className="text-xl font-bold text-white">Add New Course</h3><button onClick={()=>setShowModal(false)}><XCircle/></button></div>
                        <form onSubmit={handleSubmit} className="space-y-3">
                            <InputField label="Title" value={form.title} onChange={(e:any)=>setForm({...form, title: e.target.value})} required />
                            <div className="flex gap-2">
                                <InputField label="Price" type="number" value={form.price} onChange={(e:any)=>setForm({...form, price: Number(e.target.value)})} required />
                                <div className="mb-4 flex-1">
                                    <label className="block text-sm font-medium text-gray-300 mb-1">Difficulty</label>
                                    <select className="w-full px-4 py-3 bg-nexus-darker/50 border border-white/10 rounded-lg text-white" value={form.difficulty} onChange={(e:any)=>setForm({...form, difficulty: e.target.value})}>
                                        <option>Beginner</option><option>Intermediate</option><option>Advanced</option>
                                    </select>
                                </div>
                            </div>
                            <InputField label="Description" value={form.description} onChange={(e:any)=>setForm({...form, description: e.target.value})} />
                            <InputField label="Thumbnail URL" value={form.thumbnail} onChange={(e:any)=>setForm({...form, thumbnail: e.target.value})} />
                            <PrimaryButton type="submit" className="w-full mt-4">Publish Course</PrimaryButton>
                        </form>
                    </GlassCard>
                </div>
            )}

            <div className="grid gap-4">
                {courses.length === 0 && <p className="text-gray-500">No courses available.</p>}
                {courses.map(c => (
                    <GlassCard key={c.id} className="p-4 flex gap-4 items-center">
                        <img src={c.thumbnail || 'https://via.placeholder.com/100'} className="w-20 h-20 rounded object-cover" alt="thumb"/>
                        <div className="flex-1">
                            <h4 className="font-bold text-white">{c.title}</h4>
                            <p className="text-sm text-gray-400">{c.description}</p>
                            <div className="flex gap-2 mt-1">
                                <span className="text-nexus-gold font-bold">${c.price}</span>
                                <span className="text-xs bg-white/10 px-2 py-1 rounded text-gray-300">{c.difficulty}</span>
                            </div>
                        </div>
                        <button onClick={async()=>{if(window.confirm('Delete course?')){await deleteCourse(c.id); refresh();}}} className="text-red-400 hover:text-red-300">Delete</button>
                    </GlassCard>
                ))}
            </div>
        </div>
    );
};
