import React from "react";
import { useRef, useState, useEffect } from "react";
import { v4 as uuidv4 } from "uuid";

const Manager = ({ user, token, onLogout }) => {
  const ref = useRef();
  const passref = useRef();
  const [visible, setVisible] = useState({});
  const [form, setform] = useState({ site: "", username: "", password: "" });
  const [passwordarray, setPasswordarray] = useState([]);
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    id: null,
  });
  const [blur, setBlur] = useState(false);
  const [saving, setSaving] = useState(false);

  const getSafeUrl = (site) => {
    if (typeof site !== "string") return null;
    const trimmed = site.trim();
    if (!trimmed || trimmed.startsWith("//")) return null;
    const candidate = /^[a-zA-Z][a-zA-Z\d+.-]*:/.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;
    try {
      const parsed = new URL(candidate);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        return parsed.href;
      }
    } catch {
      return null;
    }
    return null;
  };

  const getpassword = async () => {
    if (!token) return;
    try {
      let request = await fetch("/api/passwords", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (request.status === 401) {
        onLogout?.();
        return;
      }
      if (!request.ok) {
        throw new Error(`HTTP error ${request.status}`);
      }
      let passwords = await request.json();
      if (Array.isArray(passwords)) {
        setPasswordarray(passwords);
      }
    } catch (error) {
      console.error("Failed to fetch passwords:", error);
    }
  };

  useEffect(() => {
    if (token) {
      getpassword();
    }
  }, [token]);

  const showpassword = () => {
    if (passref.current.type === "password") {
      passref.current.type = "text";
    } else {
      passref.current.type = "password";
    }
  };
  const showpass=(id)=>{
    setVisible(visible===id?null:id);
  };
  const savepassword = async () => {
    if (saving) return;
    if (
      form.site.trim().length > 3 &&
      form.username.trim().length > 3 &&
      form.password.trim().length > 3
    ) {
      let record = {
        ...form,
        site: form.site.trim(),
        username: form.username.trim(),
        id: form.id || uuidv4(),
      };
      delete record._id;
      setSaving(true);
      try {
        let saveResponse = await fetch("/api/passwords", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(record),
        });
        if (saveResponse.status === 401) {
          onLogout?.();
          return;
        }
        if (!saveResponse.ok) {
          throw new Error(`Save failed with status ${saveResponse.status}`);
        }
        setPasswordarray((prev) => {
          const exists = prev.some((item) => item.id === record.id);
          if (exists) {
            return prev.map((item) => (item.id === record.id ? record : item));
          }
          return [...prev, record];
        });
        setform({ site: "", username: "", password: "" });
      } catch (error) {
        console.error("Failed to save password:", error);
        alert("ERROR: password not saved to database");
      } finally {
        setSaving(false);
      }
    } else {
      alert("ERROR: password not saved");
    }
  };

  const delpassword = (id) => {
    setBlur(true);
    setConfirmDialog({ isOpen: true, id });
  };

  const handleConfirmDelete = async () => {
    const id = confirmDialog.id;
    setConfirmDialog({ isOpen: false, id: null });
    setBlur(false);

    try {
      let delResponse = await fetch("/api/passwords", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ id }),
      });
      if (delResponse.status === 401) {
        onLogout?.();
        return;
      }
      if (!delResponse.ok) {
        throw new Error(`Delete failed with status ${delResponse.status}`);
      }
      setPasswordarray((prev) => prev.filter((item) => item.id !== id));
    } catch (error) {
      console.error("Failed to delete from server:", error);
      alert("ERROR: failed to delete password from database");
    }
  };

  const handleCancelDelete = () => {
    setConfirmDialog({ isOpen: false, id: null });
    setBlur(false);
  };

  const editpassword = (id) => {
    const target = passwordarray.find((i) => i.id === id);
    if (!target) return;
    setform({ ...target, id: id });
  };

  const handlechange = (e) => {
    setform({ ...form, [e.target.name]: e.target.value });
  };

  return (
    <>
      <div
        className={`p-3 md:p-0 md:mycontainer min-h-[88.2vh] ${blur ? "blur" : ""}`}
      >
        <h1 className="text-4xl font-bold text-center drop-shadow-md">
          <div className="logo font-bold text-slate-800 text-2xl">
            <span className="text-green-600">&lt;</span>
            Retain
            <span className="text-green-600">R/ &gt;</span>
          </div>
        </h1>
        <p className="text-green-800 text-lg text-center mb-6 drop-shadow-sm">
          Your own password manager
        </p>

        {/* Glassmorphism Card for Inputs */}
        <div className="bg-white/30 backdrop-blur-lg border border-white/50 shadow-xl rounded-2xl flex flex-col p-4 sm:p-6 text-slate-800 gap-5 sm:gap-8 items-center max-w-4xl mx-auto">
          <input
            value={form.site}
            onChange={handlechange}
            placeholder="Enter website URL"
            className="rounded-full bg-white/40 backdrop-blur-sm border border-white/50 w-full px-4 py-2 shadow-inner focus:outline-none focus:ring-2 focus:ring-green-400/50 placeholder-slate-600 text-slate-800"
            type="text"
            name="site"
            id="site"
          />
          <div className="flex flex-col md:flex-row w-full gap-4 md:gap-8 justify-between">
            <input
              value={form.username}
              onChange={handlechange}
              placeholder="Enter Username"
              className="rounded-full bg-white/40 backdrop-blur-sm border border-white/50 w-full px-4 py-2 shadow-inner focus:outline-none focus:ring-2 focus:ring-green-400/50 placeholder-slate-600 text-slate-800"
              type="text"
              name="username"
              id="username"
            />
            <div className="relative w-full">
              <input
                ref={passref}
                type="password"
                value={form.password}
                onChange={handlechange}
                placeholder="Enter Password"
                className="rounded-full bg-white/40 backdrop-blur-sm border border-white/50 w-full px-4 pr-14 py-2 shadow-inner focus:outline-none focus:ring-2 focus:ring-green-400/50 placeholder-slate-600 text-slate-800"
                name="password"
                id="password"
              />
              <span
                className="absolute right-3 top-2 cursor-pointer font-semibold text-sm text-green-800 hover:text-green-950"
                onClick={showpassword}
              >
                Show
              </span>
            </div>
          </div>
          <button
            onClick={savepassword}
            disabled={saving}
            className="flex gap-2 justify-center items-center bg-green-500/50 backdrop-blur-md rounded-full px-6 py-2 w-fit hover:bg-green-500/70 border border-white/50 shadow-lg transition-all font-semibold"
          >
            <lord-icon
              src="https://cdn.lordicon.com/jgnvfzqg.json"
              trigger="hover"
            ></lord-icon>
            Save Password
          </button>
        </div>

        <div className="passwords max-w-4xl mx-auto mt-8">
          <h2 className="font-bold text-2xl py-4 text-slate-800 drop-shadow-md">
            Your passwords
          </h2>
          {passwordarray.length === 0 && (
            <div className="text-slate-700 bg-white/30 backdrop-blur-sm border border-white/40 p-4 rounded-xl shadow-md w-fit">
              No Passwords to show
            </div>
          )}
          {passwordarray.length != 0 && (
            <div className="rounded-xl overflow-x-auto shadow-xl border border-white/40 backdrop-blur-lg bg-white/20 mb-10">
              <table className="table-auto w-full min-w-[540px] md:min-w-0">
                <thead className="bg-white/40 border-b border-white/50 text-slate-800">
                  <tr>
                    <th className="py-3 px-2">Site</th>
                    <th className="py-3 px-2">Username</th>
                    <th className="py-3 px-2">Passwords</th>
                    <th className="py-3 px-2">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/30">
                  {passwordarray.map((item) => {
                    const safeHref = getSafeUrl(item.site);
                    return (
                      <tr
                        key={item.id}
                        className="hover:bg-white/30 transition-all text-slate-800"
                      >
                        <td className="text-center w-32 py-3 px-2 border-r border-white/30">
                          {safeHref ? (
                            <a
                              href={safeHref}
                              target="_blank"
                              rel="noreferrer"
                              className="hover:underline"
                            >
                              {item.site}
                            </a>
                          ) : (
                            <span>{item.site}</span>
                          )}
                        </td>
                        <td className="text-center w-32 py-3 px-2 border-r border-white/30">
                          {item.username}
                        </td>
                        <td className="text-center w-32 py-3 px-3 border-r border-white/30">
                          <div className="flex items-center justify-between gap-2 max-w-[180px] mx-auto">
                            <span className="flex-1 min-w-0 truncate text-center font-mono text-sm">
                              {visible===item.id?item.password:"*".repeat(item.password.length)}
                            </span>
                            <button
                              type="button"
                              onClick={()=>showpass(item.id)}
                              title={visible===item.id?"Hide":"Show"}
                              className="shrink-0 p-1 rounded-full hover:bg-white/40 transition-all cursor-pointer flex items-center justify-center"
                            >
                              <img
                                className="w-5 h-5 object-contain"
                                src={visible===item.id?"/icon/hidden.png":"/icon/eye.png"}
                                alt={visible===item.id?"Hide":"Show"}
                              />
                            </button>
                          </div>
                        </td>
                        <td className="text-center w-32 py-3 px-2 whitespace-nowrap">
                          <span
                            className="cursor-pointer mx-2 font-medium hover:text-green-800"
                            onClick={() => {
                              editpassword(item.id);
                            }}
                          >
                            Edit
                          </span>
                          <span
                            className="cursor-pointer mx-2 font-medium hover:text-red-700"
                            onClick={() => {
                              delpassword(item.id);
                            }}
                          >
                            Delete
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
      {confirmDialog.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-xs">
          <div className="bg-white/40 backdrop-blur-xl border border-white/60 shadow-2xl rounded-2xl p-6 max-w-sm w-full mx-4 text-slate-800 text-center">
            <h3 className="text-xl font-bold mb-2">Confirm Deletion</h3>
            <p className="text-slate-600 mb-6 text-sm">
              Are you sure you want to delete this password? This action cannot
              be undone.
            </p>
            <div className="flex justify-center gap-4">
              <button
                onClick={handleCancelDelete}
                className="px-5 py-2 rounded-full bg-white/50 hover:bg-white/75 border border-white/50 text-slate-700 font-medium transition-all shadow-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                className="px-5 py-2 rounded-full bg-red-500/70 hover:bg-red-500/90 text-white font-medium shadow-md transition-all border border-red-300/50 cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Manager;
