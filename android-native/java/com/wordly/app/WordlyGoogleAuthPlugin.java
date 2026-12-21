package com.wordly.app;

import android.app.Activity;
import android.net.Uri;

import androidx.annotation.NonNull;
import androidx.core.content.ContextCompat;
import androidx.credentials.ClearCredentialStateRequest;
import androidx.credentials.Credential;
import androidx.credentials.CredentialManager;
import androidx.credentials.CredentialManagerCallback;
import androidx.credentials.CustomCredential;
import androidx.credentials.GetCredentialRequest;
import androidx.credentials.GetCredentialResponse;
import androidx.credentials.exceptions.ClearCredentialException;
import androidx.credentials.exceptions.GetCredentialCancellationException;
import androidx.credentials.exceptions.GetCredentialException;
import androidx.credentials.exceptions.NoCredentialException;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.libraries.identity.googleid.GetGoogleIdOption;
import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption;
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential;
import com.google.android.libraries.identity.googleid.GoogleIdTokenParsingException;

@CapacitorPlugin(name = "WordlyGoogleAuth")
public class WordlyGoogleAuthPlugin extends Plugin {

    @PluginMethod
    public void signIn(PluginCall call) {
        String rawClientId = call.getString("serverClientId", "");
        String serverClientId = rawClientId == null ? "" : rawClientId.trim();
        if (serverClientId.isEmpty()) {
            call.reject("Missing Google Web Client ID.", "MISSING_CLIENT_ID");
            return;
        }

        Activity activity = getActivity();
        if (activity == null) {
            call.reject("Activity unavailable.", "NO_ACTIVITY");
            return;
        }

        CredentialManager credentialManager = CredentialManager.create(activity);
        launchSignInWithGoogleSheet(activity, credentialManager, serverClientId, call);
    }

    private void launchSignInWithGoogleSheet(
            Activity activity,
            CredentialManager credentialManager,
            String serverClientId,
            PluginCall call
    ) {
        GetSignInWithGoogleOption googleSignInOption = new GetSignInWithGoogleOption.Builder(serverClientId)
                .build();

        GetCredentialRequest request = new GetCredentialRequest.Builder()
                .addCredentialOption(googleSignInOption)
                .build();

        credentialManager.getCredentialAsync(
                activity,
                request,
                null,
                ContextCompat.getMainExecutor(activity),
                new CredentialManagerCallback<GetCredentialResponse, GetCredentialException>() {
                    @Override
                    public void onResult(GetCredentialResponse result) {
                        handleCredentialResult(result, call);
                    }

                    @Override
                    public void onError(@NonNull GetCredentialException error) {
                        if (error instanceof GetCredentialCancellationException) {
                            JSObject cancelled = new JSObject();
                            cancelled.put("cancelled", true);
                            call.resolve(cancelled);
                            return;
                        }
                        if (error instanceof NoCredentialException) {
                            launchFallbackGoogleIdSheet(activity, credentialManager, serverClientId, call);
                            return;
                        }
                        String msg = error.getMessage() != null ? error.getMessage() : "Google sign-in failed.";
                        call.reject(msg, "NATIVE_FAILED");
                    }
                }
        );
    }

    private void launchFallbackGoogleIdSheet(
            Activity activity,
            CredentialManager credentialManager,
            String serverClientId,
            PluginCall call
    ) {
        GetGoogleIdOption fallbackOption = new GetGoogleIdOption.Builder()
                .setFilterByAuthorizedAccounts(false)
                .setServerClientId(serverClientId)
                .setAutoSelectEnabled(false)
                .build();

        GetCredentialRequest request = new GetCredentialRequest.Builder()
                .addCredentialOption(fallbackOption)
                .build();

        credentialManager.getCredentialAsync(
                activity,
                request,
                null,
                ContextCompat.getMainExecutor(activity),
                new CredentialManagerCallback<GetCredentialResponse, GetCredentialException>() {
                    @Override
                    public void onResult(GetCredentialResponse result) {
                        handleCredentialResult(result, call);
                    }

                    @Override
                    public void onError(@NonNull GetCredentialException error) {
                        if (error instanceof GetCredentialCancellationException) {
                            JSObject cancelled = new JSObject();
                            cancelled.put("cancelled", true);
                            call.resolve(cancelled);
                            return;
                        }
                        String msg = error.getMessage() != null ? error.getMessage() : "No Google account available.";
                        call.reject(msg, "NO_CREDENTIAL");
                    }
                }
        );
    }

    private void handleCredentialResult(GetCredentialResponse response, PluginCall call) {
        Credential credential = response != null ? response.getCredential() : null;
        if (credential instanceof CustomCredential
                && GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL.equals(credential.getType())) {
            try {
                GoogleIdTokenCredential googleCred = GoogleIdTokenCredential.createFrom(credential.getData());
                String idToken = googleCred.getIdToken();
                if (idToken == null || idToken.trim().isEmpty()) {
                    call.reject("Could not read Google sign-in token.", "EMPTY_TOKEN");
                    return;
                }
                JSObject out = new JSObject();
                out.put("idToken", idToken);
                out.put("email", googleCred.getId());
                if (googleCred.getDisplayName() != null) {
                    out.put("displayName", googleCred.getDisplayName());
                }
                Uri photo = googleCred.getProfilePictureUri();
                if (photo != null) {
                    out.put("photoUrl", photo.toString());
                }
                call.resolve(out);
            } catch (GoogleIdTokenParsingException parseError) {
                call.reject("Could not parse Google account details.", "PARSE_ERROR");
            }
        } else {
            call.reject("Unsupported credential returned.", "UNSUPPORTED_CREDENTIAL");
        }
    }

    @PluginMethod
    public void signOut(PluginCall call) {
        Activity activity = getActivity();
        if (activity == null) {
            JSObject out = new JSObject();
            out.put("cleared", true);
            call.resolve(out);
            return;
        }
        try {
            CredentialManager credentialManager = CredentialManager.create(activity);
            credentialManager.clearCredentialStateAsync(
                    new ClearCredentialStateRequest(),
                    null,
                    ContextCompat.getMainExecutor(activity),
                    new CredentialManagerCallback<Void, ClearCredentialException>() {
                        @Override
                        public void onResult(Void unused) {
                            JSObject out = new JSObject();
                            out.put("cleared", true);
                            call.resolve(out);
                        }

                        @Override
                        public void onError(@NonNull ClearCredentialException error) {
                            JSObject out = new JSObject();
                            out.put("cleared", false);
                            call.resolve(out);
                        }
                    }
            );
        } catch (Exception ignored) {
            JSObject out = new JSObject();
            out.put("cleared", false);
            call.resolve(out);
        }
    }
}
