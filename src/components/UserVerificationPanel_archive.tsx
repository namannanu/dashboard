
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckCircle, XCircle, Clock, Search, Filter, Eye, Mail, Phone } from "lucide-react";
import UserDetailsModal from "./UserDetailsModal";

interface UserVerificationPanelProps {
  apiIntegration?: any;
  connectionStatus?: string;
}

const UserVerificationPanel = ({ apiIntegration, connectionStatus }: UserVerificationPanelProps) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Load users from API
  useEffect(() => {
    if (apiIntegration?.api) {
      loadUsers();
    }
  }, [apiIntegration]);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const userData = await apiIntegration.api.getAllUsers();
      setUsers(userData || []);
    } catch (error) {
      console.error('Failed to load users:', error);
      // Fall back to mock data on error
      setUsers(mockUsers);
    } finally {
      setLoading(false);
    }
  };

  // Handle user approval
  const handleApproveUser = async (userId: string) => {
    try {
      await apiIntegration.api.updateUser(userId, { verificationStatus: 'verified', status: 'verified' });
      await loadUsers(); // Refresh data
    } catch (error) {
      console.error('Failed to approve user:', error);
    }
  };

  // Handle user rejection
  const handleRejectUser = async (userId: string) => {
    try {
      await apiIntegration.api.updateUser(userId, { verificationStatus: 'rejected', status: 'rejected' });
      await loadUsers(); // Refresh data
    } catch (error) {
      console.error('Failed to reject user:', error);
    }
  };

  // Handle sending ticket
  const handleSendTicket = async (userId: string) => {
    try {
      // This would typically create a ticket for the user
      await apiIntegration.api.createTicket({ userId });
      await loadUsers(); // Refresh data
    } catch (error) {
      console.error('Failed to send ticket:', error);
    }
  };

  // Mock user data - fallback when API data is not available
  const mockUsers = [
    {
      id: "USR001",
      name: "Priya Sharma",
      phone: "+91 98765-43210",
      email: "priya.sharma@email.com",
      faceId: "FACE-AWS-001",
      ticketId: "TKT-2024-001",
      status: "verified",
      hasTicket: true,
      uploadedPhoto: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face",
      aadhaarPhoto: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face&sat=-100",
      registrationDate: "2024-01-15",
      verificationDate: "2024-01-15"
    },
    {
      id: "USR002",
      name: "Rahul Kumar",
      phone: "+91 87654-32109",
      email: "rahul.kumar@email.com",
      faceId: "FACE-AWS-002",
      ticketId: null,
      status: "pending",
      hasTicket: false,
      uploadedPhoto: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face",
      aadhaarPhoto: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face&sat=-100",
      registrationDate: "2024-01-14",
      verificationDate: null
    },
    {
      id: "USR003",
      name: "Anita Singh",
      phone: "+91 76543-21098",
      email: "anita.singh@email.com",
      faceId: "FACE-AWS-003",
      ticketId: "TKT-2024-003",
      status: "verified",
      hasTicket: true,
      uploadedPhoto: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face",
      aadhaarPhoto: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face&sat=-100",
      registrationDate: "2024-01-13",
      verificationDate: "2024-01-14"
    },
    {
      id: "USR004",
      name: "Vikash Gupta",
      phone: "+91 65432-10987",
      email: "vikash.gupta@email.com",
      faceId: null,
      ticketId: null,
      status: "rejected",
      hasTicket: false,
      uploadedPhoto: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face",
      aadhaarPhoto: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face&sat=-100",
      registrationDate: "2024-01-12",
      verificationDate: "2024-01-13"
    }
  ];

  // Use API data if available, otherwise fall back to mock data
  const displayUsers = loading ? [] : (users.length > 0 ? users : mockUsers);

  const filteredUsers = displayUsers.filter(user => {
    const matchesSearch = user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.phone?.includes(searchTerm);
    const matchesStatus = statusFilter === "all" || 
                         user.status === statusFilter || 
                         user.verificationStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleViewDetails = (user: any) => {
    setSelectedUser(user);
    setIsModalOpen(true);
  };

  const getStatusBadge = (user: any) => {
    const status = user.verificationStatus || user.status;
    const hasTicket = user.ticketId || user.hasTicket;
    
    if (status === "verified" && hasTicket) {
      return <Badge className="bg-green-100 text-green-800 border-green-300">Verified + Ticket</Badge>;
    } else if (status === "verified") {
      return <Badge className="bg-blue-100 text-blue-800 border-blue-300">Verified</Badge>;
    } else if (status === "pending") {
      return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-300">Pending</Badge>;
    } else {
      return <Badge className="bg-red-100 text-red-800 border-red-300">Rejected</Badge>;
    }
  };

  const getOutlineColor = (user: any) => {
    const status = user.verificationStatus || user.status;
    const hasTicket = user.ticketId || user.hasTicket;
    
    if (status === "verified" && hasTicket) return "border-green-500";
    if (status === "verified" && !hasTicket) return "border-red-500";
    if (status === "pending") return "border-yellow-500";
    return "border-gray-500";
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">User Verification</h2>
        <p className="text-gray-600">Review and verify user photo uploads and Aadhaar documents</p>
        {connectionStatus && (
          <div className="mt-2">
            <Badge variant={connectionStatus === 'connected' ? 'default' : 'destructive'}>
              Backend: {connectionStatus}
            </Badge>
          </div>
        )}
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Filter className="h-5 w-5" />
            <span>Filters</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search by name, email, or phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Filter by status" />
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

      {/* User Grid */}
      {loading ? (
        <Card>
          <CardContent className="text-center py-12">
            <p className="text-gray-500">Loading users...</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredUsers.map((user) => (
          <Card key={user.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg">{user.name}</CardTitle>
                  <CardDescription>ID: {user.id}</CardDescription>
                </div>
                {getStatusBadge(user)}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Contact Info */}
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Phone className="h-4 w-4" />
                  <span>{user.phone}</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Mail className="h-4 w-4" />
                  <span>{user.email}</span>
                </div>
              </div>

              {/* Photo Comparison */}
              <div className="space-y-3">
                <h4 className="font-medium text-gray-900">Photo Verification</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Uploaded Photo</p>
                    <div className={`relative border-4 rounded-lg overflow-hidden ${getOutlineColor(user)}`}>
                      <img 
                        src={user.uploadedPhoto} 
                        alt="User upload"
                        className="w-full h-32 object-cover"
                      />
                      {user.status === "verified" && user.hasTicket && (
                        <div className="absolute top-2 right-2 bg-green-500 rounded-full p-1">
                          <CheckCircle className="h-4 w-4 text-white" />
                        </div>
                      )}
                      {user.status === "verified" && !user.hasTicket && (
                        <div className="absolute top-2 right-2 bg-red-500 rounded-full p-1">
                          <XCircle className="h-4 w-4 text-white" />
                        </div>
                      )}
                      {user.status === "pending" && (
                        <div className="absolute top-2 right-2 bg-yellow-500 rounded-full p-1">
                          <Clock className="h-4 w-4 text-white" />
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Aadhaar Photo</p>
                    <div className={`relative border-4 rounded-lg overflow-hidden ${getOutlineColor(user)}`}>
                      <img 
                        src={user.aadhaarPhoto} 
                        alt="Aadhaar"
                        className="w-full h-32 object-cover"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Details */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-500">Face ID</p>
                  <p className="font-mono text-xs">{user.faceId || "Not generated"}</p>
                </div>
                <div>
                  <p className="text-gray-500">Ticket ID</p>
                  <p className="font-mono text-xs">{user.ticketId || "No ticket"}</p>
                </div>
                <div>
                  <p className="text-gray-500">Registered</p>
                  <p>{user.registrationDate}</p>
                </div>
                <div>
                  <p className="text-gray-500">Verified</p>
                  <p>{user.verificationDate || "Pending"}</p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex space-x-2 pt-4">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="flex-1 hover-glow" 
                  onClick={() => handleViewDetails(user)}
                >
                  <Eye className="h-4 w-4 mr-2" />
                  View Details
                </Button>
                {(user.status === "pending" || user.verificationStatus === "pending") && (
                  <>
                    <Button 
                      size="sm" 
                      className="bg-green-600 hover:bg-green-700"
                      onClick={() => handleApproveUser(user.id || user._id)}
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Approve
                    </Button>
                    <Button 
                      variant="destructive" 
                      size="sm"
                      onClick={() => handleRejectUser(user.id || user._id)}
                    >
                      <XCircle className="h-4 w-4 mr-2" />
                      Reject
                    </Button>
                  </>
                )}
                {((user.status === "verified" || user.verificationStatus === "verified") && !(user.hasTicket || user.ticketId)) && (
                  <Button 
                    size="sm" 
                    className="bg-blue-600 hover:bg-blue-700"
                    onClick={() => handleSendTicket(user.id || user._id)}
                  >
                    <Mail className="h-4 w-4 mr-2" />
                    Send Ticket
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
        </div>
      )}

      {!loading && filteredUsers.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <p className="text-gray-500">No users found matching your criteria.</p>
          </CardContent>
        </Card>
      )}

      {/* User Details Modal */}
      {selectedUser && (
        <UserDetailsModal
          user={selectedUser}
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedUser(null);
          }}
        />
      )}
    </div>
  );
};

export default UserVerificationPanel;
  