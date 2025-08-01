import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CheckCircle, XCircle, Clock, Search, Filter, Eye, Mail, Phone, User, UserPlus, List, Users } from "lucide-react";
import UserDetailsModal from "./UserDetailsModal";
import { useApiContext } from "@/contexts/ApiIntegrationContext";

// Updated User interface to match backend schema
interface User {
  _id: string;
  fullName: string;
  email: string;
  password?: string;
  phone: string;
  role: 'user' | 'employee';
  permissions?: string[];
  avatar?: string;
  faceId?: string;
  verificationStatus: 'pending' | 'verified' | 'rejected';
  aadhaarPhoto?: string;
  uploadedPhoto?: string;
  lastLogin?: Date;
  status: 'active' | 'suspended';
  createdAt?: Date;
  updatedAt?: Date;
}

const UserVerificationPanelRedesigned = () => {
  const api = useApiContext();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filteredUsers, setFilteredUsers] = useState<any[]>([]);
  const [pendingUsers, setPendingUsers] = useState<any[]>([]);

  // Update filtered users when API data changes or filters change
  useEffect(() => {
    let filtered = (api.users || []) as any[];
    let pending = filtered.filter(user => user.verificationStatus === 'pending');

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(user => 
        user.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.FullName?.toLowerCase().includes(searchTerm.toLowerCase()) || // Legacy support
        user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.phone?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter(user => 
        user.verificationStatus === statusFilter
      );
    }

    setFilteredUsers(filtered);
    setPendingUsers(pending);
  }, [api.users, searchTerm, statusFilter]);

  // Handle user verification
  const handleVerifyUser = async (userId: string) => {
    try {
      await api.verifyUser(userId);
      await api.fetchUsers(); // Refresh users data
    } catch (error) {
      console.error('Failed to verify user:', error);
    }
  };

  // Handle user rejection
  const handleRejectUser = async (userId: string) => {
    try {
      await api.rejectUser(userId);
      await api.fetchUsers(); // Refresh users data
    } catch (error) {
      console.error('Failed to reject user:', error);
    }
  };

  // Handle status change from dropdown
  const handleStatusChange = async (userId: string, newStatus: string) => {
    try {
      switch (newStatus) {
        case 'verified':
          await api.verifyUser(userId);
          break;
        case 'rejected':
          await api.rejectUser(userId);
          break;
        case 'pending':
          await api.updateUser(userId, { verificationStatus: 'pending' });
          break;
        default:
          console.warn('Unknown status:', newStatus);
          return;
      }
      await api.fetchUsers(); // Refresh users data
    } catch (error) {
      console.error('Failed to update user status:', error);
    }
  };

  const handleViewDetails = (user: any) => {
    setSelectedUser(user);
    setIsModalOpen(true);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "verified":
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-200">Verified</Badge>;
      case "pending":
        return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">Pending</Badge>;
      case "rejected":
        return <Badge variant="destructive">Rejected</Badge>;
      default:
        return <Badge variant="secondary">Unknown</Badge>;
    }
  };

  const getOutlineColor = (status: string, hasTicket: boolean) => {
    if (status === "verified") return "border-green-500";
    if (status === "pending") return "border-yellow-500";
    if (status === "rejected") return "border-red-500";
    return "border-gray-300";
  };

  const formatDate = (date: string | Date | undefined) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString();
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold gradient-text">User Verification Dashboard</h1>
          <p className="text-muted-foreground">
            Manage facial recognition verification for event attendees
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="px-3 py-1">
            Total: {api.users?.length || 0}
          </Badge>
          <Badge className="bg-green-100 text-green-800 px-3 py-1">
            Verified: {api.users?.filter(u => u.verificationStatus === 'verified').length || 0}
          </Badge>
          <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 px-3 py-1">
            Pending: {pendingUsers.length || 0}
          </Badge>
          <Badge variant="destructive" className="px-3 py-1">
            Rejected: {api.users?.filter(u => u.verificationStatus === 'rejected').length || 0}
          </Badge>
        
          <Button className="bg-primary hover:bg-primary/90">
            <UserPlus className="h-4 w-4 mr-2" />
            Create New User
          </Button>
        </div>
      </div>

      {/* Pending Verification Cards Section */}
      {pendingUsers.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            <Clock className="h-5 w-5 text-yellow-600" />
            <h2 className="text-2xl font-bold text-yellow-600">Pending Verifications</h2>
            <Badge className="bg-yellow-100 text-yellow-800">{pendingUsers.length}</Badge>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {pendingUsers.map((user) => {
              const userId = user._id || user.id;
              
              return (
                <Card key={userId} className="card-enhanced hover-lift border-yellow-200 bg-yellow-50/50">
                  <CardContent className="p-6">
                    {/* Header with name and status */}
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="font-semibold text-lg">
                          {user.fullName || user.FullName || 'Unknown User'}
                        </h3>
                        <div className="flex items-center space-x-2 mt-1">
                          <Mail className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">{user.email}</span>
                        </div>
                        {user.phone && (
                          <div className="flex items-center space-x-2 mt-1">
                            <Phone className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm text-muted-foreground">{user.phone}</span>
                          </div>
                        )}
                      </div>
                      <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                        <Clock className="h-3 w-3 mr-1" />
                        Pending
                      </Badge>
                    </div>

                    {/* User Photo */}
                    <div className="flex justify-center mb-4">
                      <div className="relative border-4 rounded-lg overflow-hidden border-yellow-500 w-24 h-24">
                        <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                          <User className="h-8 w-8 text-gray-400" />
                        </div>
                        <div className="absolute top-1 right-1 bg-yellow-500 rounded-full p-1">
                          <Clock className="h-3 w-3 text-white" />
                        </div>
                      </div>
                    </div>

                    {/* User Info */}
                    <div className="space-y-2 text-sm mb-4">
                      <div className="flex justify-between">
                        <span className="text-gray-500">Role:</span>
                        <span className="capitalize">{user.role || 'user'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Status:</span>
                        <span className="capitalize">{user.status || 'active'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Registered:</span>
                        <span>{formatDate(user.createdAt)}</span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex space-x-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex-1" 
                        onClick={() => handleViewDetails(user)}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </Button>
                      <Button 
                        size="sm" 
                        className="gradient-success text-white border-none hover-glow"
                        onClick={() => handleVerifyUser(userId)}
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Approve
                      </Button>
                      <Button 
                        variant="destructive" 
                        size="sm"
                        onClick={() => handleRejectUser(userId)}
                      >
                        <XCircle className="h-4 w-4 mr-1" />
                        Reject
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* All Users Table Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <List className="h-5 w-5 text-gray-600" />
            <h2 className="text-2xl font-bold">All Users</h2>
            <Badge variant="outline">{api.users?.length || 0} users</Badge>
          </div>
          
          {/* Filters */}
          <Card className="w-fit">
            <CardContent className="p-4">
              <div className="flex gap-4">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search users..."
                    className="pl-10 w-64"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-40">
                    <Filter className="h-4 w-4 mr-2" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="verified">Verified</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Loading State */}
        {api.loading.users && (
          <Card>
            <CardContent className="p-8">
              <div className="text-center">
                <div className="animate-pulse">Loading users...</div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Error State */}
        {api.errors.users && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="p-6">
              <p className="text-red-600">Error loading users: {api.errors.users}</p>
              <Button onClick={() => api.fetchUsers()} className="mt-2">
                Retry
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Users Table */}
        {!api.loading.users && !api.errors.users && (
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Verification</TableHead>
                    <TableHead>Last Login</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.map((user) => {
                    const userId = user._id || user.id;
                    const status = user.verificationStatus || 'pending';
                    
                    return (
                      <TableRow key={userId} className="hover:bg-gray-50">
                        <TableCell className="font-medium">
                          <div className="flex items-center space-x-2">
                            <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                              <User className="h-4 w-4 text-gray-400" />
                            </div>
                            <span>{user.fullName || user.FullName || 'Unknown User'}</span>
                          </div>
                        </TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>{user.phone || 'N/A'}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="capitalize">
                            {user.role || 'user'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={user.status === 'active' ? 'default' : 'secondary'} className="capitalize">
                            {user.status || 'active'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Select 
                            value={status} 
                            onValueChange={(newStatus) => handleStatusChange(userId, newStatus)}
                          >
                            <SelectTrigger className="w-32 h-8">
                              <SelectValue>{getStatusBadge(status)}</SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="pending">
                                <div className="flex items-center space-x-2">
                                  <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">Pending</Badge>
                                </div>
                              </SelectItem>
                              <SelectItem value="verified">
                                <div className="flex items-center space-x-2">
                                  <Badge className="bg-green-100 text-green-800 hover:bg-green-200">Verified</Badge>
                                </div>
                              </SelectItem>
                              <SelectItem value="rejected">
                                <div className="flex items-center space-x-2">
                                  <Badge variant="destructive">Rejected</Badge>
                                </div>
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>{formatDate(user.lastLogin)}</TableCell>
                        <TableCell>
                          <div className="flex space-x-1">
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={() => handleViewDetails(user)}
                            >
                              <Eye className="h-3 w-3" />
                            </Button>
                            
                            {status === "pending" && (
                              <>
                                <Button 
                                  size="sm" 
                                  className="bg-green-600 hover:bg-green-700 text-white"
                                  onClick={() => handleVerifyUser(userId)}
                                >
                                  <CheckCircle className="h-3 w-3" />
                                </Button>
                                <Button 
                                  variant="destructive" 
                                  size="sm"
                                  onClick={() => handleRejectUser(userId)}
                                >
                                  <XCircle className="h-3 w-3" />
                                </Button>
                              </>
                            )}
                            
                            {status === "rejected" && (
                              <Button 
                                size="sm" 
                                className="bg-green-600 hover:bg-green-700 text-white"
                                onClick={() => handleVerifyUser(userId)}
                              >
                                <CheckCircle className="h-3 w-3" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>

              {/* Empty State */}
              {filteredUsers.length === 0 && (
                <div className="flex flex-col items-center justify-center py-12">
                  <Users className="h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-semibold text-gray-600 mb-2">No users found</h3>
                  <p className="text-gray-500 text-center">
                    {searchTerm || statusFilter !== "all" 
                      ? "Try adjusting your search or filter criteria"
                      : "No users have been registered yet"
                    }
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {/* User Details Modal */}
      <UserDetailsModal
        user={selectedUser}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
};

export default UserVerificationPanelRedesigned;
