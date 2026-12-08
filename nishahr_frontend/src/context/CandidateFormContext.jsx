import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import CandidateFormModal from "../Components/CandidateFormModal/CandidateFormModal";

/* One popup for the whole site. Any component can open it with useCandidateForm().openForm() */
const CandidateFormContext = createContext({ openForm: () => {}, closeForm: () => {} });

export const CandidateFormProvider = ({ children }) => {
    const [open, setOpen] = useState(false);

    const openForm = useCallback(() => setOpen(true), []);
    const closeForm = useCallback(() => setOpen(false), []);
    const value = useMemo(() => ({ openForm, closeForm }), [openForm, closeForm]);

    return (
        <CandidateFormContext.Provider value={value}>
            {children}

            {/* later, when the backend is ready, add:
                onSubmit={(formData) => axios.post(`${API_URL}/api/candidate`, formData)} */}
            <CandidateFormModal open={open} onClose={closeForm} />
        </CandidateFormContext.Provider>
    );
};

export const useCandidateForm = () => useContext(CandidateFormContext);