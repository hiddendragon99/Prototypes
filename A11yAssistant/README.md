<h1>Space for prototypes and experiments.</h1>

<h2>A11yAssistant</h2>
Prototype of a simple step-by-step process to maximize the accessibility of envelopes. 
Codifies the complex steps and knowledge based on the <a href="https://support.docusign.com/s/document-item?language=en_US&bundleId=ensuring-accessible-signing-and-sending-experiences&topicId=ensuring-accessible-signing-and-sending-experiences.pdf&_LANG=enus">Ensuring Accessible Signing and Sending
Experiences</a> document and allows an extensible, no error means to handle the complexities of making envelopes accessible.

To upload HTML, create an envelope in Sending app and drop in some tags with and without tooltips. On the tagger page, hit Preview button and then tab into the document to get to the screen reader mode button. Activate the button and then inspect the document in the browser to see its HTML. Copy the div with class='page-tabs' that contains all the envelope info into the Upload HTML dialog in the A11yAssistant app. Then you'll be able to edit tooltips directly in the app to increase accessibility.

Alternatively, you can copy the entire HTML from one of the HTML files in this repository that begin with the word 'preview'.