import { useState, useEffect, useRef } from "react";
import { adminAPI } from "../services/adminAPI";
import { Search, X, User, Mail, Building2 } from "lucide-react";

export default function AdminSearch({
  selectedAdmins = [],
  onAddAdmin,
  onRemoveAdmin,
  placeholder = "Search for admins...",
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const searchRef = useRef(null);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target) &&
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setShowDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const searchAdmins = async () => {
      if (searchTerm.trim().length < 2) {
        setSearchResults([]);
        setShowDropdown(false);
        return;
      }

      setIsLoading(true);
      try {
        const response = await adminAPI.getAllAdmins(searchTerm.trim());
        if (response.success) {
          // Filter out already selected admins
          const filteredResults = response.admins.filter(
            (admin) =>
              !selectedAdmins.some((selected) => selected._id === admin._id)
          );
          setSearchResults(filteredResults);
          setShowDropdown(true);
        }
      } catch (error) {
        console.error("Error searching admins:", error);
        setSearchResults([]);
      } finally {
        setIsLoading(false);
      }
    };

    const debounceTimer = setTimeout(searchAdmins, 300);
    return () => clearTimeout(debounceTimer);
  }, [searchTerm, selectedAdmins]);

  const handleSelectAdmin = (admin) => {
    onAddAdmin(admin);
    setSearchTerm("");
    setSearchResults([]);
    setShowDropdown(false);
  };

  const handleInputChange = (e) => {
    setSearchTerm(e.target.value);
    if (e.target.value.trim().length >= 2) {
      setShowDropdown(true);
    }
  };

  return (
    <div className="space-y-3">
      {/* Selected Admins */}
      {selectedAdmins.length > 0 && (
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-700">
            Selected In-charges ({selectedAdmins.length})
          </label>
          <div className="space-y-2">
            {selectedAdmins.map((admin) => (
              <div
                key={admin._id}
                className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-blue-100 rounded-full">
                    <User className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium text-slate-900">{admin.name}</p>
                    <div className="flex items-center space-x-4 text-sm text-slate-600">
                      <span className="flex items-center">
                        <Mail className="w-3 h-3 mr-1" />
                        {admin.email}
                      </span>
                      {admin.club && (
                        <span className="flex items-center">
                          <Building2 className="w-3 h-3 mr-1" />
                          {admin.club}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveAdmin(admin._id)}
                  className="p-1 text-red-600 hover:text-red-800 hover:bg-red-100 rounded-full transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search Input */}
      <div className="relative" ref={searchRef}>
        <label className="block text-sm font-medium text-slate-700 mb-2">
          Search Staff In-charges
        </label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input
            type="text"
            value={searchTerm}
            onChange={handleInputChange}
            onFocus={() =>
              searchTerm.trim().length >= 2 && setShowDropdown(true)
            }
            placeholder={placeholder}
            className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
          />
          {isLoading && (
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
            </div>
          )}
        </div>

        {/* Search Results Dropdown */}
        {showDropdown && (
          <div
            ref={dropdownRef}
            className="absolute z-10 w-full mt-1 bg-white border border-slate-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
            {searchResults.length > 0 ? (
              searchResults.map((admin) => (
                <button
                  key={admin._id}
                  type="button"
                  onClick={() => handleSelectAdmin(admin)}
                  className="w-full p-3 text-left hover:bg-slate-50 border-b border-slate-100 last:border-b-0 transition-colors">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-slate-100 rounded-full">
                      <User className="w-4 h-4 text-slate-600" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-slate-900">{admin.name}</p>
                      <div className="flex items-center space-x-4 text-sm text-slate-600">
                        <span className="flex items-center">
                          <Mail className="w-3 h-3 mr-1" />
                          {admin.email}
                        </span>
                        {admin.club && (
                          <span className="flex items-center">
                            <Building2 className="w-3 h-3 mr-1" />
                            {admin.club}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </button>
              ))
            ) : searchTerm.trim().length >= 2 && !isLoading ? (
              <div className="p-4 text-center text-slate-500">
                <User className="w-8 h-8 mx-auto mb-2 text-slate-400" />
                <p>No admins found matching "{searchTerm}"</p>
              </div>
            ) : searchTerm.trim().length < 2 ? (
              <div className="p-4 text-center text-slate-500">
                <Search className="w-8 h-8 mx-auto mb-2 text-slate-400" />
                <p>Type at least 2 characters to search</p>
              </div>
            ) : null}
          </div>
        )}
      </div>

      <p className="text-xs text-slate-500">
        Search by name, email, or club to find staff members to assign as
        in-charges
      </p>
    </div>
  );
}
