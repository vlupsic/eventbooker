import org.glassfish.jersey.server.ResourceConfig;
import org.glassfish.hk2.utilities.binding.AbstractBinder;
import org.glassfish.jersey.server.ServerProperties;


public class App extends ResourceConfig {

    public App() {

        property(ServerProperties.BV_SEND_ERROR_IN_RESPONSE, true);

        AbstractBinder binder = new AbstractBinder() {
            @Override
            protected void configure() {
                //this.bind(MySqlAbstractRepository.class).to(SubjectRepository.class);
            }
        };
        register(binder);

        packages("java");
    }
}
