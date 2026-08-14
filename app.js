// ==========================================
// FIREBASE IMPORTS
// ==========================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-app.js";

import {
    getAuth,
    signInAnonymously,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";

import {
    getFirestore,
    collection,
    addDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";


// ==========================================
// FIREBASE CONFIGURATION
// ==========================================

const firebaseConfig = {
    apiKey: "AIzaSyC8Pn1N3l-OAO-Sw004Z5ovg8ouWSwRj6s",
    authDomain: "brgy-complain-system.firebaseapp.com",
    projectId: "brgy-complain-system",
    storageBucket: "brgy-complain-system.firebasestorage.app",
    messagingSenderId: "937937602268",
    appId: "1:937937602268:web:12d42654d5899695fd9619"
};


// ==========================================
// INITIALIZE FIREBASE
// ==========================================

const app = initializeApp(firebaseConfig);

const auth = getAuth(app);

const db = getFirestore(app);


// ==========================================
// GET HTML ELEMENTS
// ==========================================

const complaintForm =
    document.getElementById("complaintForm");

const submitButton =
    document.getElementById("submitButton");


// ==========================================
// FIREBASE USER
// ==========================================

let currentUser = null;


// ==========================================
// DISABLE BUTTON WHILE CONNECTING
// ==========================================

submitButton.disabled = true;

submitButton.textContent =
    "Connecting to system...";


// ==========================================
// AUTHENTICATION
// ==========================================

async function initializeAuthentication() {

    try {

        console.log(
            "Connecting to Firebase Authentication..."
        );

        await signInAnonymously(auth);

        console.log(
            "Anonymous sign-in requested."
        );

    } catch (error) {

        console.error(
            "Authentication failed:",
            error
        );

        submitButton.disabled = true;

        submitButton.textContent =
            "System Connection Failed";

        alert(
            "Firebase Authentication failed.\n\n" +
            "Please check that Anonymous Authentication is enabled in your Firebase Console."
        );
    }
}


// ==========================================
// WATCH AUTHENTICATION STATE
// ==========================================

onAuthStateChanged(auth, (user) => {

    if (user) {

        currentUser = user;

        console.log(
            "Firebase connected successfully!"
        );

        console.log(
            "Anonymous User ID:",
            user.uid
        );


        // Enable submit button

        submitButton.disabled = false;

        submitButton.textContent =
            "Submit Complaint";

    } else {

        currentUser = null;

        console.log(
            "No Firebase user authenticated."
        );

    }

});


// Start Firebase authentication
initializeAuthentication();


// ==========================================
// FORM SUBMISSION
// ==========================================

complaintForm.addEventListener(
    "submit",
    async function (event) {

        event.preventDefault();


        // ==================================
        // CHECK FIREBASE LOGIN
        // ==================================

        if (!currentUser) {

            alert(
                "The system is still connecting to Firebase.\n\n" +
                "Please wait a few seconds and try again."
            );

            return;
        }


        // ==================================
        // GET FORM VALUES
        // ==================================

        const fullName =
            document
                .getElementById("fullName")
                .value
                .trim();

        const contact =
            document
                .getElementById("contact")
                .value
                .trim();

        const email =
            document
                .getElementById("email")
                .value
                .trim();

        const address =
            document
                .getElementById("address")
                .value
                .trim();

        const category =
            document
                .getElementById("category")
                .value;

        const subject =
            document
                .getElementById("subject")
                .value
                .trim();

        const description =
            document
                .getElementById("description")
                .value
                .trim();


        // ==================================
        // VALIDATION
        // ==================================

        if (
            fullName === "" ||
            contact === "" ||
            address === "" ||
            category === "" ||
            subject === "" ||
            description === ""
        ) {

            alert(
                "Please complete all required fields."
            );

            return;
        }


        // ==================================
        // GENERATE REFERENCE NUMBER
        // ==================================

        const referenceNumber =
            generateReferenceNumber();


        // ==================================
        // BUTTON LOADING
        // ==================================

        submitButton.disabled = true;

        submitButton.textContent =
            "Submitting...";


        try {

            console.log(
                "Saving complaint to Firestore..."
            );


            // ==================================
            // SAVE DATA TO FIRESTORE
            // ==================================

            const complaintRef =
                await addDoc(
                    collection(
                        db,
                        "complaints"
                    ),
                    {

                        referenceNumber:
                            referenceNumber,

                        fullName:
                            fullName,

                        contactNumber:
                            contact,

                        email:
                            email,

                        address:
                            address,

                        category:
                            category,

                        subject:
                            subject,

                        description:
                            description,

                        status:
                            "Pending",

                        submittedBy:
                            currentUser.uid,

                        createdAt:
                            serverTimestamp()
                    }
                );


            // ==================================
            // SUCCESS
            // ==================================

            console.log(
                "Complaint saved successfully!"
            );

            console.log(
                "Document ID:",
                complaintRef.id
            );


            alert(
                "COMPLAINT SUBMITTED SUCCESSFULLY!\n\n" +
                "Reference Number:\n" +
                referenceNumber +
                "\n\n" +
                "Please save this reference number."
            );


            // Clear form

            complaintForm.reset();


        } catch (error) {

            console.error(
                "Firestore error:",
                error
            );


            // ==================================
            // SHOW SPECIFIC ERROR
            // ==================================

            if (
                error.code ===
                "permission-denied"
            ) {

                alert(
                    "Permission denied.\n\n" +
                    "Please check your Firestore Security Rules."
                );

            } else {

                alert(
                    "Unable to submit your complaint.\n\n" +
                    "Firebase Error:\n" +
                    error.message
                );
            }

        } finally {

            // Restore button

            if (currentUser) {

                submitButton.disabled =
                    false;

                submitButton.textContent =
                    "Submit Complaint";
            }

        }

    }
);


// ==========================================
// GENERATE REFERENCE NUMBER
// ==========================================

function generateReferenceNumber() {

    const date =
        new Date();

    const year =
        date.getFullYear();

    const month =
        String(
            date.getMonth() + 1
        ).padStart(2, "0");

    const day =
        String(
            date.getDate()
        ).padStart(2, "0");

    const random =
        Math.random()
            .toString(36)
            .substring(2, 8)
            .toUpperCase();

    return (
        "BRGY-" +
        year +
        month +
        day +
        "-" +
        random
    );
}