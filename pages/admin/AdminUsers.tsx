
import React, { useEffect, useState } from 'react';
import { GlassCard, PrimaryButton, InputField } from '../../components/UIComponents';
import { getUsers, toggleBlockUser } from '../../services/mockBackend'; // Make sure toggleBlockUser is exported in mockBackend
import { User } from '../../types';
import { Search, Ban, CheckCircle } from 'lucide-react';

export const AdminUsers = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [search, setSearch] = useState('');

    const refresh = () => getUsers().then(setUsers);
    useEffect(() => { refresh(); }, []);

    const handleBlock = async (uid: string) => {
        // Assuming toggleBlockUser exists in mockBackend
        // If not, add it: export const toggleBlockUser = async(id) => { ...update isBlocked... }
        try {
            await toggleBlockUser(uid); 
            refresh();
        } catch(e) { console.error(e); }
    };

    const filteredUsers = users.filter(u => 
        u.name.toLowerCase().includes(search.toLowerCase()) || 
        u.email.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div>
            <h2 className="text-2xl font-bold text-white mb-6">User Management</h2>
            <div className="flex mb-6">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-3 text-gray-500" size={20} />
                    <input 
                        type="text" 
                        placeholder="Search users..." 
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full bg-nexus-darker border border-white/10 rounded-lg py-2 pl-10 pr-4 text-white focus:outline-none focus:border-nexus-gold"
                    />
                </div>
            </div>

            <div className="grid gap-4">
                {filteredUsers.map(user => (
                    <GlassCard key={user.id} className="p-4 flex justify-between items-center">
                        <div className="flex items-center gap-4">
                            <img src={user.profilePicture || `https://ui-avatars.com/api/?name=${user.name}`} className="w-12 h-12 rounded-full" alt="User" />
                            <div>
                                <h4 className="font-bold text-white">{user.name} {user.role === 'ADMIN' && <span className="text-xs bg-nexus-gold text-black px-2 rounded">ADMIN</span>}</h4>
                                <p className="text-sm text-gray-400">{user.email}</p>
                                <p className="text-xs text-gray-500">Joined: {new Date(user.joinDate).toLocaleDateString()}</p>
                            </div>
                        </div>
                        {user.role !== 'ADMIN' && (
                            <button 
                                onClick={() => handleBlock(user.id)}
                                className={`px-4 py-2 rounded text-sm font-bold ${user.isBlocked ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}
                            >
                                {user.isBlocked ? 'Unblock' : 'Block'}
                            </button>
                        )}
                    </GlassCard>
                ))}
            </div>
        </div>
    );
};
